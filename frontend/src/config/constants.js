// Application Constants
export const APP_CONFIG = {
    name: import.meta.env.VITE_APP_NAME || 'StellarScholar',
    version: '1.0.0',
    description: 'Sustainable Scholarship & Learn2Earn System'
};

// Stellar Configuration
export const STELLAR_CONFIG = {
    network: import.meta.env.VITE_STELLAR_NETWORK || 'testnet',
    horizonUrl: import.meta.env.VITE_STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org',
    networkPassphrase: 'Test SDF Network ; September 2015', // Testnet passphrase
    assetCode: 'USDC',
    // Testnet USDC issuer - replace with actual testnet USDC issuer
    assetIssuer: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'
};

// Quiz Configuration
export const QUIZ_CONFIG = {
    rewardAmount: parseFloat(import.meta.env.VITE_QUIZ_REWARD_AMOUNT) || 0.5,
    passingScore: 70,
    timeLimit: 300, // 5 minutes in seconds
    maxAttempts: 2
};

// UI Configuration
export const UI_CONFIG = {
    goldenRatio: 1.618,
    colors: {
        primary: '#0A192F', // Navy
        secondary: '#00BFFF', // Stellar Blue
        accent: '#FFD700', // Gold
        background: '#FFFFFF', // White
        text: '#0A192F'
    },
    breakpoints: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px'
    }
};

// User Roles
export const USER_ROLES = {
    STUDENT: 'student',
    CONTRIBUTOR: 'contributor',
    ADMIN: 'admin',
    GRADUATE: 'graduate'
};

// Pool Status
export const POOL_STATUS = {
    ACTIVE: 'active',
    PAUSED: 'paused',
    COMPLETED: 'completed',
    DRAFT: 'draft'
};

// Transaction Types
export const TRANSACTION_TYPES = {
    QUIZ_REWARD: 'quiz_reward',
    POOL_CONTRIBUTION: 'pool_contribution',
    SCHOLARSHIP_DISTRIBUTION: 'scholarship_distribution',
    GRADUATE_CONTRIBUTION: 'graduate_contribution'
};