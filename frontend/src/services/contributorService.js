const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export const contributorService = {
    // Get contributor dashboard data
    async getContributorStats(userId) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/users/contributor-stats`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get contributor impact metrics
    async getImpactMetrics() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/users/impact-metrics`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get contributor leaderboard
    async getLeaderboard(limit = 10) {
        try {
            const response = await fetch(`${API_BASE_URL}/users/leaderboard?limit=${limit}`)
            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.leaderboard, error: null }
        } catch (error) {
            // Return demo data if API fails
            return {
                data: [
                    {
                        id: 1,
                        first_name: "Sarah",
                        last_name: "Chen",
                        total_contributed: 2500,
                        contribution_count: 15,
                        pools_supported: 8,
                        students_helped: 50,
                        badge_count: 6
                    },
                    {
                        id: 2,
                        first_name: "Marcus",
                        last_name: "Johnson",
                        total_contributed: 2200,
                        contribution_count: 12,
                        pools_supported: 6,
                        students_helped: 44,
                        badge_count: 5
                    },
                    {
                        id: 3,
                        first_name: "Elena",
                        last_name: "Rodriguez",
                        total_contributed: 1800,
                        contribution_count: 18,
                        pools_supported: 10,
                        students_helped: 36,
                        badge_count: 4
                    }
                ],
                error: null
            }
        }
    },

    // Calculate badges based on contribution data (client-side for demo)
    calculateBadges(contributorStats) {
        const badges = []
        const stats = contributorStats || {}

        // First Contribution Badge
        if (stats.totalContributions > 0) {
            badges.push({
                id: 'first_contribution',
                name: 'First Contribution',
                description: 'Made your first contribution to a scholarship pool',
                icon: '🎯',
                earned: true,
                earnedAt: stats.firstContributionDate
            })
        }

        // Generous Contributor Badge
        if (stats.totalContributed >= 100) {
            badges.push({
                id: 'generous_contributor',
                name: 'Generous Contributor',
                description: 'Contributed over $100 to scholarship pools',
                icon: '💝',
                earned: true,
                earnedAt: stats.firstContributionDate
            })
        }

        // Major Donor Badge
        if (stats.totalContributed >= 1000) {
            badges.push({
                id: 'major_donor',
                name: 'Major Donor',
                description: 'Contributed over $1,000 to scholarship pools',
                icon: '🏆',
                earned: true,
                earnedAt: stats.firstContributionDate
            })
        }

        // Pool Creator Badge
        if (stats.poolsCreated > 0) {
            badges.push({
                id: 'pool_creator',
                name: 'Pool Creator',
                description: 'Created a scholarship pool',
                icon: '🏗️',
                earned: true,
                earnedAt: stats.firstPoolCreatedDate
            })
        }

        // Impact Maker Badge
        if (stats.studentsHelped >= 5) {
            badges.push({
                id: 'impact_maker',
                name: 'Impact Maker',
                description: 'Helped 5 or more students through contributions',
                icon: '🌟',
                earned: true,
                earnedAt: stats.firstContributionDate
            })
        }

        // Add potential badges (not yet earned)
        const potentialBadges = [
            {
                id: 'first_contribution',
                name: 'First Contribution',
                description: 'Make your first contribution to a scholarship pool',
                icon: '🎯',
                earned: false,
                requirement: 'Make your first contribution'
            },
            {
                id: 'generous_contributor',
                name: 'Generous Contributor',
                description: 'Contribute over $100 to scholarship pools',
                icon: '💝',
                earned: false,
                requirement: `Contribute $${100 - (stats.totalContributed || 0)} more`
            },
            {
                id: 'major_donor',
                name: 'Major Donor',
                description: 'Contribute over $1,000 to scholarship pools',
                icon: '🏆',
                earned: false,
                requirement: `Contribute $${1000 - (stats.totalContributed || 0)} more`
            }
        ]

        // Filter out already earned badges from potential badges
        const earnedBadgeIds = badges.map(b => b.id)
        const availableBadges = potentialBadges.filter(b => !earnedBadgeIds.includes(b.id))

        return {
            earned: badges,
            available: availableBadges
        }
    }
}