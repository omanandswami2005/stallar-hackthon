import { quizService } from './quizService'
import { poolService } from './poolService'
import { stellarService } from './stellarService'

export const dashboardService = {
    // Get comprehensive dashboard data for a user
    async getDashboardData(user) {
        try {
            const results = await Promise.allSettled([
                this.getQuizStats(user),
                this.getWalletStats(user),
                this.getScholarshipStats(user),
                this.getRecentActivity(user),
                this.getAvailableOpportunities(user)
            ])

            const [quizStats, walletStats, scholarshipStats, recentActivity, opportunities] = results.map(
                result => result.status === 'fulfilled' ? result.value : { error: result.reason }
            )

            return {
                success: true,
                data: {
                    quizStats,
                    walletStats,
                    scholarshipStats,
                    recentActivity,
                    opportunities
                }
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    },

    // Get quiz-related statistics
    async getQuizStats(user) {
        try {
            const [attemptsResult, availableResult] = await Promise.all([
                quizService.getUserAttempts(50), // Get more attempts for better stats
                quizService.getQuizzes(null, 50)
            ])

            const attempts = attemptsResult.data || []
            const availableQuizzes = availableResult.data || []

            const completedQuizzes = attempts.filter(attempt => attempt.passed).length
            const totalAttempts = attempts.length
            const totalEarned = attempts
                .filter(attempt => attempt.passed)
                .reduce((sum, attempt) => sum + parseFloat(attempt.quiz?.reward_amount || 0), 0)

            const averageScore = attempts.length > 0
                ? attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length
                : 0

            const categoryStats = {}
            attempts.forEach(attempt => {
                const category = attempt.quiz?.category || 'general'
                if (!categoryStats[category]) {
                    categoryStats[category] = { total: 0, passed: 0 }
                }
                categoryStats[category].total++
                if (attempt.passed) {
                    categoryStats[category].passed++
                }
            })

            return {
                completedQuizzes,
                totalAttempts,
                totalEarned,
                averageScore: Math.round(averageScore),
                availableQuizzes: availableQuizzes.filter(quiz => !quiz.attempted || !quiz.passed).length,
                categoryStats,
                recentAttempts: attempts.slice(0, 5)
            }
        } catch (error) {
            return { error: error.message }
        }
    },

    // Get wallet-related statistics
    async getWalletStats(user) {
        try {
            if (!user?.stellarAddress) {
                return {
                    connected: false,
                    balances: [],
                    totalBalance: 0,
                    hasUSDCTrustline: false
                }
            }

            const [balanceResult, trustlineResult, transactionResult] = await Promise.all([
                stellarService.getAccountBalance(user.stellarAddress),
                stellarService.hasUSDCTrustline(user.stellarAddress),
                stellarService.getTransactionHistory(user.stellarAddress, 10)
            ])

            const balances = balanceResult.success ? balanceResult.balances : []
            const usdcBalance = balances.find(b => b.assetCode === 'USDC')?.balance || '0'
            const xlmBalance = balances.find(b => b.assetType === 'native')?.balance || '0'

            return {
                connected: true,
                balances,
                usdcBalance: parseFloat(usdcBalance),
                xlmBalance: parseFloat(xlmBalance),
                totalBalance: parseFloat(usdcBalance), // Focus on USDC for rewards
                hasUSDCTrustline: trustlineResult.success ? trustlineResult.hasTrustline : false,
                recentTransactions: transactionResult.success ? transactionResult.transactions.slice(0, 5) : []
            }
        } catch (error) {
            return { error: error.message }
        }
    },

    // Get scholarship-related statistics
    async getScholarshipStats(user) {
        try {
            const [contributionsResult, scholarshipsResult, poolsResult] = await Promise.all([
                poolService.getUserContributions(),
                poolService.getUserScholarships(),
                poolService.getPools('active', 10)
            ])

            const contributions = contributionsResult.data || []
            const scholarships = scholarshipsResult.data || []
            const availablePools = poolsResult.data || []

            const totalContributed = contributions.reduce(
                (sum, contrib) => sum + parseFloat(contrib.amount), 0
            )
            const totalReceived = scholarships.reduce(
                (sum, scholarship) => sum + parseFloat(scholarship.amount), 0
            )

            return {
                totalContributed,
                totalReceived,
                contributionCount: contributions.length,
                scholarshipCount: scholarships.length,
                availablePools: availablePools.length,
                recentContributions: contributions.slice(0, 3),
                recentScholarships: scholarships.slice(0, 3)
            }
        } catch (error) {
            return { error: error.message }
        }
    },

    // Get recent activity across all areas
    async getRecentActivity(user) {
        try {
            const activities = []

            // Get recent quiz attempts
            const attemptsResult = await quizService.getUserAttempts(5)
            if (attemptsResult.data) {
                attemptsResult.data.forEach(attempt => {
                    activities.push({
                        type: 'quiz',
                        action: attempt.passed ? 'completed' : 'attempted',
                        title: attempt.quiz?.title || 'Quiz',
                        description: attempt.passed
                            ? `Earned ${attempt.quiz?.reward_amount || 0} USDC`
                            : `Scored ${attempt.score}%`,
                        timestamp: attempt.created_at,
                        success: attempt.passed
                    })
                })
            }

            // Get recent contributions
            const contributionsResult = await poolService.getUserContributions()
            if (contributionsResult.data) {
                contributionsResult.data.slice(0, 3).forEach(contribution => {
                    activities.push({
                        type: 'contribution',
                        action: 'contributed',
                        title: contribution.pool?.name || 'Scholarship Pool',
                        description: `Contributed ${contribution.amount} USDC`,
                        timestamp: contribution.created_at,
                        success: true
                    })
                })
            }

            // Get recent scholarships
            const scholarshipsResult = await poolService.getUserScholarships()
            if (scholarshipsResult.data) {
                scholarshipsResult.data.slice(0, 3).forEach(scholarship => {
                    activities.push({
                        type: 'scholarship',
                        action: 'received',
                        title: scholarship.pool?.name || 'Scholarship Pool',
                        description: `Received ${scholarship.amount} USDC scholarship`,
                        timestamp: scholarship.created_at,
                        success: true
                    })
                })
            }

            // Sort by timestamp (most recent first)
            activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

            return activities.slice(0, 10) // Return top 10 most recent
        } catch (error) {
            return { error: error.message }
        }
    },

    // Get available opportunities for the user
    async getAvailableOpportunities(user) {
        try {
            const opportunities = []

            // Get available quizzes
            const quizzesResult = await quizService.getQuizzes(null, 10)
            if (quizzesResult.data) {
                const availableQuizzes = quizzesResult.data.filter(quiz => !quiz.attempted || !quiz.passed)
                availableQuizzes.slice(0, 5).forEach(quiz => {
                    opportunities.push({
                        type: 'quiz',
                        title: quiz.title,
                        description: `Earn ${quiz.reward_amount} USDC`,
                        category: quiz.category,
                        reward: parseFloat(quiz.reward_amount),
                        action: 'Take Quiz',
                        id: quiz.id
                    })
                })
            }

            // Get active scholarship pools
            const poolsResult = await poolService.getPools('active', 5)
            if (poolsResult.data) {
                poolsResult.data.forEach(pool => {
                    opportunities.push({
                        type: 'pool',
                        title: pool.name,
                        description: `${pool.current_balance}/${pool.target_amount} USDC funded`,
                        category: 'scholarship',
                        action: 'Apply',
                        id: pool.id
                    })
                })
            }

            return opportunities
        } catch (error) {
            return { error: error.message }
        }
    }
}