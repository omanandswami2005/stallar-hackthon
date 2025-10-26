const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export const graduateService = {
    // Check if user is eligible as a graduate (received scholarships)
    async checkGraduateEligibility() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/users/graduate-eligibility`, {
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

    // Calculate graduate stats from scholarship data (client-side for demo)
    calculateGraduateStats(scholarships, contributions) {
        const scholarshipData = scholarships || []
        const contributionData = contributions || []

        const totalReceived = scholarshipData.reduce(
            (sum, scholarship) => sum + parseFloat(scholarship.amount), 0
        )
        const totalContributed = contributionData.reduce(
            (sum, contribution) => sum + parseFloat(contribution.amount), 0
        )

        const payItForwardRatio = totalReceived > 0 ? (totalContributed / totalReceived) * 100 : 0
        const isGraduate = scholarshipData.length > 0
        const hasGivenBack = contributionData.length > 0

        // Calculate sustainability impact
        const studentsHelped = Math.floor(totalContributed / 50) // Estimate $50 per student
        const cycleMultiplier = totalReceived > 0 ? totalContributed / totalReceived : 0

        return {
            isGraduate,
            hasGivenBack,
            totalReceived,
            totalContributed,
            payItForwardRatio,
            scholarshipsReceived: scholarshipData.length,
            contributionsMade: contributionData.length,
            studentsHelped,
            cycleMultiplier,
            firstScholarshipDate: scholarshipData.length > 0
                ? scholarshipData.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0].created_at
                : null,
            firstContributionDate: contributionData.length > 0
                ? contributionData.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0].created_at
                : null
        }
    },

    // Get suggested contribution amounts based on scholarships received
    getSuggestedContributions(totalReceived) {
        const suggestions = []

        if (totalReceived > 0) {
            // Suggest 5%, 10%, 25% of what they received
            suggestions.push(
                {
                    percentage: 5,
                    amount: totalReceived * 0.05,
                    description: "Small but meaningful contribution",
                    impact: "Help 1 student with quiz rewards"
                },
                {
                    percentage: 10,
                    amount: totalReceived * 0.10,
                    description: "Recommended pay-it-forward amount",
                    impact: "Support multiple students' learning journey"
                },
                {
                    percentage: 25,
                    amount: totalReceived * 0.25,
                    description: "Generous contribution",
                    impact: "Create significant impact for future students"
                }
            )
        } else {
            // For non-graduates, suggest fixed amounts
            suggestions.push(
                {
                    amount: 25,
                    description: "Starter contribution",
                    impact: "Help students with quiz rewards"
                },
                {
                    amount: 50,
                    description: "Standard contribution",
                    impact: "Support a student's learning path"
                },
                {
                    amount: 100,
                    description: "Generous contribution",
                    impact: "Make a significant difference"
                }
            )
        }

        return suggestions
    },

    // Get pay-it-forward stories and testimonials
    async getPayItForwardStories() {
        try {
            const response = await fetch(`${API_BASE_URL}/stories/pay-it-forward`)
            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.stories, error: null }
        } catch (error) {
            // Return demo stories if API fails
            return {
                data: [
                    {
                        id: 1,
                        name: "Sarah Chen",
                        graduationYear: 2023,
                        major: "Computer Science",
                        scholarshipReceived: 500,
                        contributionMade: 150,
                        story: "The scholarship I received helped me focus on my studies instead of working part-time. Now I'm giving back to help other students achieve their dreams.",
                        currentRole: "Software Engineer at TechCorp"
                    },
                    {
                        id: 2,
                        name: "Marcus Johnson",
                        graduationYear: 2022,
                        major: "Data Science",
                        scholarshipReceived: 750,
                        contributionMade: 200,
                        story: "This platform changed my life. The blockchain education I received through quizzes landed me my first job. I'm proud to contribute back to the community.",
                        currentRole: "Data Analyst at FinanceFlow"
                    }
                ],
                error: null
            }
        }
    }
}