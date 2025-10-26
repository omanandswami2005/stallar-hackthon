const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export const quizService = {
    // Get all available quizzes
    async getQuizzes(category = null, limit = 10) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const params = new URLSearchParams()
            if (category) params.append('category', category)
            if (limit) params.append('limit', limit.toString())

            const response = await fetch(`${API_BASE_URL}/quizzes?${params}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.quizzes, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get specific quiz with questions
    async getQuiz(quizId) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.quiz, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Submit quiz attempt
    async submitQuizAttempt(quizId, submissionData) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/quizzes/${quizId}/attempt`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(submissionData)
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error || data.message } }
            }

            return { data: data.attempt, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get quiz categories
    async getCategories() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/quizzes/meta/categories`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.categories, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get user's quiz attempts
    async getUserAttempts(limit = 10, passed = null) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const params = new URLSearchParams()
            if (limit) params.append('limit', limit.toString())
            if (passed !== null) params.append('passed', passed.toString())

            const response = await fetch(`${API_BASE_URL}/quizzes/user/attempts?${params}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            return { data: data.attempts, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    }
}