/**
 * Authentication Service - Frontend API Integration
 * Handles user authentication, registration, and profile management
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export const authService = {
    /**
     * Register new user
     */
    async signUp(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Registration failed' };
            }

            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Sign in user
     */
    async signIn(email, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Login failed' };
            }

            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Sign out user
     */
    async signOut() {
        try {
            const token = localStorage.getItem('auth_token');

            if (token) {
                await fetch(`${API_BASE_URL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });
            }

            // Clear local storage regardless of API response
            localStorage.removeItem('auth_token');
            localStorage.removeItem('wallet_address');

            return { success: true };
        } catch (error) {
            // Still clear local storage even if API call fails
            localStorage.removeItem('auth_token');
            localStorage.removeItem('wallet_address');
            return { success: true }; // Don't fail logout on API error
        }
    },

    /**
     * Verify JWT token validity
     */
    async verifyToken() {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/verify`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                // Token is invalid or expired
                localStorage.removeItem('auth_token');
                return { success: false, error: data.error?.message || 'Invalid token' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            // Network error or invalid token
            localStorage.removeItem('auth_token');
            return { success: false, error: error.message };
        }
    },

    /**
     * Get current user profile
     */
    async getProfile() {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Failed to get profile' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Update user profile
     */
    async updateProfile(updates) {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(updates),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Failed to update profile' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Update wallet address
     */
    async updateWallet(stellarAddress) {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/wallet`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ stellarAddress }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Failed to update wallet' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Verify wallet address
     */
    async verifyWallet(walletAddress, signature) {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/verify-wallet`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ walletAddress, signature }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Wallet verification failed' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Request password reset
     */
    async resetPassword(email) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Password reset failed' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Verify email with token
     */
    async verifyEmail(token) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Email verification failed' };
            }

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Refresh authentication token
     */
    async refreshToken() {
        try {
            const token = localStorage.getItem('auth_token');

            if (!token) {
                return { success: false, error: 'No authentication token' };
            }

            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                return { success: false, error: data.error?.message || 'Token refresh failed' };
            }

            // Update stored token
            localStorage.setItem('auth_token', data.data.token);

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const token = localStorage.getItem('auth_token');
        return !!token;
    },

    /**
     * Get stored authentication token
     */
    getToken() {
        return localStorage.getItem('auth_token');
    },

    /**
     * Validate institutional email domain
     */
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
        ];

        const emailLower = email.toLowerCase();
        return institutionalDomains.some(domain =>
            emailLower.includes(domain.toLowerCase())
        );
    },

    /**
     * Format API errors for display
     */
    formatError(error) {
        if (typeof error === 'string') {
            return error;
        }

        if (error?.message) {
            return error.message;
        }

        return 'An unexpected error occurred';
    }
};