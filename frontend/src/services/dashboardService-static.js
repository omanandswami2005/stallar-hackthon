// Static Dashboard Service for MVP
export const dashboardService = {
    // Get comprehensive dashboard data for a user
    async getDashboardData(user) {
        try {
            // Return static data based on user role
            const baseData = {
                quizStats: {
                    completedQuizzes: 0,
                    totalAttempts: 0,
                    totalEarned: 0,
                    averageScore: 0,
                    availableQuizzes: 5,
                    categoryStats: {},
                    recentAttempts: []
                },
                walletStats: {
                    connected: false,
                    balances: [],
                    usdcBalance: 0,
                    xlmBalance: 0,
                    totalBalance: 0,
                    hasUSDCTrustline: false,
                    recentTransactions: []
                },
                scholarshipStats: {
                    totalContributed: 0,
                    totalReceived: 0,
                    contributionCount: 0,
                    scholarshipCount: 0,
                    availablePools: 3,
                    recentContributions: [],
                    recentScholarships: []
                },
                recentActivity: [], // Always return empty array for now
                opportunities: []
            };

            // Customize based on user role
            if (user?.role === 'student') {
                baseData.opportunities = [
                    {
                        type: 'quiz',
                        title: 'JavaScript Fundamentals',
                        description: 'Earn 10 USDC',
                        category: 'programming',
                        reward: 10,
                        action: 'Take Quiz',
                        id: 'js-fundamentals'
                    },
                    {
                        type: 'quiz',
                        title: 'React Basics',
                        description: 'Earn 15 USDC',
                        category: 'frontend',
                        reward: 15,
                        action: 'Take Quiz',
                        id: 'react-basics'
                    },
                    {
                        type: 'pool',
                        title: 'Computer Science Scholarship Pool',
                        description: '350/1000 USDC funded',
                        category: 'scholarship',
                        action: 'Apply',
                        id: 'demo-cs-scholarship'
                    }
                ];
            } else if (user?.role === 'contributor') {
                baseData.scholarshipStats.totalContributed = 500;
                baseData.scholarshipStats.contributionCount = 3;
                baseData.opportunities = [
                    {
                        type: 'pool',
                        title: 'Create New Scholarship Pool',
                        description: 'Fund education for students',
                        category: 'contribution',
                        action: 'Create Pool',
                        id: 'create-pool'
                    }
                ];
            } else if (user?.role === 'graduate') {
                baseData.scholarshipStats.totalReceived = 1000;
                baseData.scholarshipStats.scholarshipCount = 2;
                baseData.opportunities = [
                    {
                        type: 'contribution',
                        title: 'Pay It Forward',
                        description: 'Help current students succeed',
                        category: 'giving-back',
                        action: 'Contribute',
                        id: 'pay-forward'
                    }
                ];
            }

            return {
                success: true,
                data: baseData
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
};