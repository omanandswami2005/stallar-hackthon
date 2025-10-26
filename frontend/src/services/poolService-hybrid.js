/**
 * Hybrid Pool Service - Static + Real Database Integration
 * Combines static demo pool with real database pools
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export const poolService = {
    // Static demo pool for immediate functionality
    staticPool: {
        id: 'demo-cs-scholarship',
        title: 'Computer Science Scholarship Pool',
        description: 'Supporting the next generation of software developers and computer scientists. This pool provides financial assistance to students pursuing CS degrees.',
        category: 'technology',
        total_amount: 1000,
        available_amount: 650,
        current_balance: 350,
        target_amount: 1000,
        min_gpa: 3.0,
        eligible_majors: ['Computer Science', 'Software Engineering', 'Information Technology', 'Data Science'],
        eligible_institutions: ['Any accredited university'],
        application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        is_active: true,
        created_by: 'demo-contributor',
        created_at: new Date('2024-01-01'),
        updated_at: new Date(),
        contributor_count: 5,
        application_count: 12,
        funded_students: 3,
        requirements: [
            'Must be enrolled in a Computer Science related program',
            'Minimum GPA of 3.0',
            'Submit a 500-word essay about your career goals',
            'Provide proof of enrollment'
        ],
        recent_contributions: [
            { amount: 100, contributor: 'Anonymous', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
            { amount: 150, contributor: 'Tech Corp', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { amount: 100, contributor: 'Alumni Donor', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        ]
    },

    /**
     * Get all scholarship pools (static + database)
     */
    async getPools(category = null, limit = 10) {
        try {
            const pools = [this.staticPool]; // Start with static pool

            // Fetch real pools from database
            try {
                const response = await fetch(`${API_BASE_URL}/pools?category=${category || 'all'}&limit=${limit - 1}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.pools && Array.isArray(result.pools)) {
                        pools.push(...result.pools);
                    }
                }
            } catch (dbError) {
                console.log('Database pools not available, using static pool only');
            }

            // Filter by category if specified
            let filteredPools = pools;
            if (category && category !== 'all' && category !== 'active') {
                filteredPools = pools.filter(pool => pool.category === category);
            }

            // Apply limit
            if (limit) {
                filteredPools = filteredPools.slice(0, limit);
            }

            return {
                success: true,
                data: filteredPools
            };
        } catch (error) {
            // Fallback to static pool only
            return {
                success: true,
                data: [this.staticPool]
            };
        }
    },

    /**
     * Get specific pool by ID
     */
    async getPool(poolId) {
        try {
            // Check if it's the static pool
            if (poolId === this.staticPool.id) {
                return {
                    success: true,
                    data: this.staticPool
                };
            }

            // Try to fetch from database
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    data: result.data
                };
            } else {
                return {
                    success: false,
                    error: 'Pool not found'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Apply to scholarship pool
     */
    async applyToPool(poolId, applicationData) {
        try {
            // Handle static pool application
            if (poolId === this.staticPool.id) {
                // Store in localStorage for demo
                const applications = JSON.parse(localStorage.getItem('poolApplications') || '[]');
                const application = {
                    id: Date.now().toString(),
                    poolId,
                    ...applicationData,
                    status: 'pending',
                    appliedAt: new Date().toISOString()
                };
                applications.push(application);
                localStorage.setItem('poolApplications', JSON.stringify(applications));

                return {
                    success: true,
                    message: 'Application submitted successfully! You will be notified when it is reviewed.',
                    data: {
                        application
                    }
                };
            }

            // Real database application - match API structure
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/apply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify({
                    amount_requested: applicationData.amount_requested,
                    reason: applicationData.reason
                })
            });

            const result = await response.json();

            if (response.ok) {
                return {
                    success: true,
                    message: result.message,
                    data: result
                };
            } else {
                return {
                    success: false,
                    error: result.error || result.message || 'Application failed'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Contribute to scholarship pool
     */
    async contributeToPool(poolId, amount, isAnonymous = false, stellar_transaction_id = null) {
        try {
            // Handle static pool contribution
            if (poolId === this.staticPool.id) {
                // Update static pool amounts
                this.staticPool.current_balance += amount;
                this.staticPool.available_amount -= amount;

                // Store contribution in localStorage
                const contributions = JSON.parse(localStorage.getItem('myContributions') || '[]');
                const contribution = {
                    id: Date.now().toString(),
                    poolId,
                    amount,
                    isAnonymous,
                    stellar_transaction_id,
                    date: new Date().toISOString(),
                    poolTitle: this.staticPool.title
                };
                contributions.push(contribution);
                localStorage.setItem('myContributions', JSON.stringify(contributions));

                return {
                    success: true,
                    data: {
                        message: `Successfully contributed ${amount} USDC to ${this.staticPool.title}`,
                        contributionId: contribution.id,
                        newBalance: this.staticPool.current_balance
                    }
                };
            }

            // Real database contribution
            console.log('🔵 Frontend sending contribution:', {
                poolId,
                amount,
                amountType: typeof amount,
                isAnonymous,
                stellar_transaction_id
            });

            const requestBody = {
                amount,
                is_anonymous: isAnonymous,
                stellar_transaction_id
            };
            console.log('📦 Request body:', JSON.stringify(requestBody));

            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/contribute`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify(requestBody)
            });

            const result = await response.json();

            if (response.ok) {
                return {
                    success: true,
                    message: result.message,
                    data: result
                };
            } else {
                // Handle error - could be string or object
                const errorMessage = typeof result.error === 'string'
                    ? result.error
                    : result.error?.message || result.message || 'Contribution failed';

                return {
                    success: false,
                    error: errorMessage
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Create new scholarship pool
     */
    async createPool(poolData) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify(poolData)
            });

            const result = await response.json();

            if (response.ok) {
                return {
                    success: true,
                    data: result.data
                };
            } else {
                return {
                    success: false,
                    error: result.error?.message || 'Pool creation failed'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get user's contributions
     */
    async getUserContributions() {
        try {
            const contributions = [];

            // Get static pool contributions from localStorage
            const localContributions = JSON.parse(localStorage.getItem('myContributions') || '[]');
            contributions.push(...localContributions);

            // Try to fetch real contributions from database - correct endpoint
            try {
                const response = await fetch(`${API_BASE_URL}/pools/contributions/me`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.contributions && Array.isArray(result.contributions)) {
                        contributions.push(...result.contributions);
                    }
                }
            } catch (dbError) {
                console.log('Database contributions not available');
            }

            return {
                success: true,
                data: contributions
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get user's scholarship applications
     */
    async getUserScholarships() {
        try {
            const scholarships = [];

            // Get static pool applications from localStorage
            const localApplications = JSON.parse(localStorage.getItem('poolApplications') || '[]');
            scholarships.push(...localApplications);

            // Try to fetch real scholarships from database - correct endpoint
            try {
                const response = await fetch(`${API_BASE_URL}/pools/applications/me`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                    }
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.applications && Array.isArray(result.applications)) {
                        scholarships.push(...result.applications);
                    }
                }
            } catch (dbError) {
                console.log('Database applications not available');
            }

            return {
                success: true,
                data: scholarships
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get pool categories
     */
    getCategories() {
        return [
            'technology',
            'engineering',
            'business',
            'healthcare',
            'education',
            'arts',
            'science',
            'general'
        ];
    },

    /**
     * Get pool statistics
     */
    async getPoolStats() {
        try {
            const pools = await this.getPools();

            if (!pools.success) {
                return { success: false, error: pools.error };
            }

            const totalPools = pools.data.length;
            const totalFunding = pools.data.reduce((sum, pool) => sum + pool.current_balance, 0);
            const totalTarget = pools.data.reduce((sum, pool) => sum + pool.target_amount, 0);
            const activePools = pools.data.filter(pool => pool.is_active).length;

            return {
                success: true,
                data: {
                    totalPools,
                    totalFunding,
                    totalTarget,
                    activePools,
                    fundingProgress: totalTarget > 0 ? (totalFunding / totalTarget) * 100 : 0
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get all applications (Admin only)
     */
    async getAllApplications(filters = {}) {
        try {
            const params = new URLSearchParams();
            if (filters.status) params.append('status', filters.status);
            if (filters.pool_id) params.append('pool_id', filters.pool_id);
            if (filters.limit) params.append('limit', filters.limit);
            if (filters.page) params.append('page', filters.page);

            const response = await fetch(`${API_BASE_URL}/admin/applications?${params}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    data: result.applications,
                    pagination: result.pagination
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Failed to fetch applications'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get single application details (Admin only)
     */
    async getApplication(applicationId) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/applications/${applicationId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    data: result.application
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Application not found'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Approve scholarship application (Admin only)
     */
    async approveApplication(applicationId, approvalData) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/applications/${applicationId}/approve`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify(approvalData)
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    message: result.message,
                    data: result
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Failed to approve application'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Reject scholarship application (Admin only)
     */
    async rejectApplication(applicationId, rejectionData) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/applications/${applicationId}/reject`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                },
                body: JSON.stringify(rejectionData)
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    message: result.message,
                    data: result
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Failed to reject application'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get all distributions (Admin only)
     */
    async getAllDistributions(filters = {}) {
        try {
            const params = new URLSearchParams();
            if (filters.pool_id) params.append('pool_id', filters.pool_id);
            if (filters.limit) params.append('limit', filters.limit);
            if (filters.page) params.append('page', filters.page);

            const response = await fetch(`${API_BASE_URL}/admin/distributions?${params}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    data: result.distributions,
                    pagination: result.pagination
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Failed to fetch distributions'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Get scholarship statistics (Admin only)
     */
    async getScholarshipStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/scholarship-stats`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    data: result.stats
                };
            } else {
                const error = await response.json();
                return {
                    success: false,
                    error: error.error || 'Failed to fetch statistics'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
};