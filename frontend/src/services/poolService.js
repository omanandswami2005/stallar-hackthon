const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
};

const handleResponse = async (response) => {
    const data = await response.json();

    if (!response.ok) {
        return { data: null, error: { message: data.error || 'Request failed' } };
    }

    return { data: data.data || data, error: null };
};

export const poolService = {
    async getPools(category = null) {
        try {
            const url = new URL(`${API_BASE_URL}/pools`);
            if (category) {
                url.searchParams.append('category', category);
            }

            const response = await fetch(url, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async getPool(poolId) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async createPool(poolData) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(poolData)
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async contributeToPool(poolId, contributionData) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/contribute`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    amount: parseFloat(contributionData.amount),
                    stellarPublicKey: contributionData.stellarPublicKey,
                    transactionHash: contributionData.transactionHash
                })
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async getPoolContributors(poolId) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/contributors`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async getUserContributions() {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/my-contributions`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async applyForScholarship(poolId, applicationData) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/apply`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(applicationData)
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async getApplications() {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/applications`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    },

    async reviewApplication(poolId, applicationId, reviewData) {
        try {
            const response = await fetch(`${API_BASE_URL}/pools/${poolId}/applications/${applicationId}/review`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(reviewData)
            });

            return await handleResponse(response);
        } catch (error) {
            return { data: null, error: { message: error.message } };
        }
    }
};