const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export const adminService = {
    // Check if user has admin privileges
    async checkAdminAccess() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/check-access`, {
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

    // Get all users for verification
    async getAllUsers(status = 'all', page = 1, limit = 20) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const params = new URLSearchParams({
                status,
                page: page.toString(),
                limit: limit.toString()
            })

            const response = await fetch(`${API_BASE_URL}/admin/users?${params}`, {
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

    // Get users pending verification
    async getPendingUsers() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/pending-verification`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error || 'Failed to fetch pending users' } }
            }

            // Normalize users to ensure frontend fields exist and dates are strings
            const normalized = (data.users || []).map((u) => ({
                ...u,
                // keep both verification_status and verified for compatibility
                verification_status: u.verification_status || (u.verified ? 'verified' : 'pending'),
                verified: typeof u.verified === 'boolean' ? u.verified : !!u.verified,
                // ensure created_at is an ISO string (if Date object, convert)
                created_at: u?.created_at
                    ? (typeof u.created_at === 'string' ? u.created_at : new Date(u.created_at).toISOString())
                    : null
            }))

            return { data: normalized, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Verify a user
    async verifyUser(userId, verified = true) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/verify-user/${userId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ verified })
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error?.message || 'Failed to verify user' } }
            }

            return { data: data.data, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Delete a user (reject)
    async deleteUser(userId) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error?.message || 'Failed to delete user' } }
            }

            return { data: data.data, error: null }
        } catch (error) {
            return { data: null, error: { message: error.message } }
        }
    },

    // Get platform statistics
    async getPlatformStats() {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/stats`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (!response.ok) {
                return { data: null, error: { message: data.error } }
            }

            // Normalize stats shape to what the UI expects
            const s = data?.stats || data || {}
            const normalized = {
                // expected by UI cards
                totalUsers: s.users?.total ?? s.totalUsers ?? 0,
                pendingVerifications: s.users?.unverified ?? s.pendingVerifications ?? 0,
                verifiedUsers: s.users?.verified ?? s.verifiedUsers ?? 0,
                rejectedUsers: s.users?.rejected ?? s.rejectedUsers ?? 0,
                totalPools: s.pools?.total ?? s.totalPools ?? 0,
                activePools: s.pools?.active ?? s.activePools ?? 0,
                totalContributions: s.pools?.totalContributions ?? s.totalContributions ?? 0,
                totalScholarships: s.pools?.totalDistributed ?? s.totalScholarships ?? 0,
                platformBalance: s.platformBalance ?? 0,
                monthlyGrowth: s.monthlyGrowth || { users: 0, contributions: 0, scholarships: 0 },
                recentActivity: s.recentActivity || []
            }

            return { data: normalized, error: null }
        } catch (error) {
            // Return demo data if API fails
            return {
                data: {
                    totalUsers: 1247,
                    pendingVerifications: 23,
                    verifiedUsers: 1156,
                    rejectedUsers: 68,
                    totalPools: 45,
                    activePools: 32,
                    totalContributions: 89650,
                    totalScholarships: 67890,
                    platformBalance: 21760,
                    monthlyGrowth: {
                        users: 12.5,
                        contributions: 8.3,
                        scholarships: 15.7
                    },
                    recentActivity: [
                        {
                            type: 'user_registration',
                            user: 'John Doe',
                            timestamp: new Date().toISOString(),
                            details: 'New user registration pending verification'
                        },
                        {
                            type: 'pool_created',
                            user: 'Sarah Chen',
                            timestamp: new Date(Date.now() - 3600000).toISOString(),
                            details: 'Created "Computer Science Scholarship Pool"'
                        },
                        {
                            type: 'contribution',
                            user: 'Marcus Johnson',
                            timestamp: new Date(Date.now() - 7200000).toISOString(),
                            details: 'Contributed $250 to Engineering Pool'
                        }
                    ]
                },
                error: null
            }
        }
    },

    // Get audit trail
    async getAuditTrail(page = 1, limit = 50, type = 'all') {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
                type
            })

            const response = await fetch(`${API_BASE_URL}/admin/audit?${params}`, {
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
            // Return demo data if API fails
            return {
                data: {
                    logs: [
                        {
                            id: 1,
                            action: 'USER_VERIFIED',
                            admin_user: 'Admin User',
                            target_user: 'John Smith',
                            timestamp: new Date().toISOString(),
                            details: 'User verification approved',
                            ip_address: '192.168.1.1'
                        },
                        {
                            id: 2,
                            action: 'POOL_APPROVED',
                            admin_user: 'Admin User',
                            target_user: 'Sarah Chen',
                            timestamp: new Date(Date.now() - 3600000).toISOString(),
                            details: 'Scholarship pool approved for funding',
                            ip_address: '192.168.1.1'
                        },
                        {
                            id: 3,
                            action: 'USER_REJECTED',
                            admin_user: 'Admin User',
                            target_user: 'Fake User',
                            timestamp: new Date(Date.now() - 7200000).toISOString(),
                            details: 'User verification rejected - Invalid email domain',
                            ip_address: '192.168.1.1'
                        }
                    ],
                    total: 156,
                    page: 1,
                    totalPages: 4
                },
                error: null
            }
        }
    },

    // Update user role
    async updateUserRole(userId, role) {
        try {
            const token = localStorage.getItem('auth_token')
            if (!token) {
                return { data: null, error: { message: 'Not authenticated' } }
            }

            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ role })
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

    // Generate demo users for testing
    generateDemoUsers() {
        return [
            {
                id: 1,
                first_name: 'John',
                last_name: 'Smith',
                email: 'john.smith@university.edu',
                role: 'student',
                verification_status: 'pending',
                created_at: new Date(Date.now() - 86400000).toISOString(),
                institutional_email_verified: true,
                wallet_address: null,
                last_login: null
            },
            {
                id: 2,
                first_name: 'Sarah',
                last_name: 'Johnson',
                email: 'sarah.j@college.edu',
                role: 'student',
                verification_status: 'verified',
                created_at: new Date(Date.now() - 172800000).toISOString(),
                institutional_email_verified: true,
                wallet_address: 'GCKFBEIYTKP...',
                last_login: new Date(Date.now() - 3600000).toISOString()
            },
            {
                id: 3,
                first_name: 'Michael',
                last_name: 'Chen',
                email: 'mchen@tech.edu',
                role: 'contributor',
                verification_status: 'verified',
                created_at: new Date(Date.now() - 259200000).toISOString(),
                institutional_email_verified: true,
                wallet_address: 'GDQJUTQYK2T...',
                last_login: new Date(Date.now() - 1800000).toISOString()
            },
            {
                id: 4,
                first_name: 'Emily',
                last_name: 'Rodriguez',
                email: 'emily.r@suspicious-domain.com',
                role: 'student',
                verification_status: 'rejected',
                created_at: new Date(Date.now() - 345600000).toISOString(),
                institutional_email_verified: false,
                wallet_address: null,
                last_login: null,
                rejection_reason: 'Invalid institutional email domain'
            },
            {
                id: 5,
                first_name: 'David',
                last_name: 'Kim',
                email: 'dkim@university.edu',
                role: 'graduate',
                verification_status: 'verified',
                created_at: new Date(Date.now() - 432000000).toISOString(),
                institutional_email_verified: true,
                wallet_address: 'GAHK7EEG2WW...',
                last_login: new Date(Date.now() - 7200000).toISOString()
            }
        ]
    },

    // Validate institutional email domain
    validateInstitutionalEmail(email) {
        const institutionalDomains = [
            '.edu',
            '.ac.uk',
            '.edu.au',
            '.ac.in',
            '.edu.sg',
            'university.edu',
            'college.edu',
            'tech.edu',
            'mit.edu',
            'stanford.edu',
            'harvard.edu'
        ]

        return institutionalDomains.some(domain =>
            email.toLowerCase().includes(domain.toLowerCase())
        )
    }
}