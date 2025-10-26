import { Horizon, Networks, Asset, Keypair, SorobanRpc, Contract, TransactionBuilder, Operation, scValToNative, nativeToScVal, xdr } from '@stellar/stellar-sdk'
import dotenv from 'dotenv'

dotenv.config()

// Stellar configuration
export const STELLAR_CONFIG = {
    network: process.env.STELLAR_NETWORK || 'testnet',
    horizonUrl: process.env.STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org',
    rpcUrl: process.env.STELLAR_RPC_URL || 'https://soroban-testnet.stellar.org',
    networkPassphrase: Networks.TESTNET,
    quizRewardAmount: process.env.QUIZ_REWARD_AMOUNT || '5000000' // 0.5 USDC with 7 decimals
}

// Create Horizon server instance
export const server = new Horizon.Server(STELLAR_CONFIG.horizonUrl)

// Create Soroban RPC server instance
export const sorobanServer = new SorobanRpc.Server(STELLAR_CONFIG.rpcUrl)

// Smart Contract IDs
export const CONTRACTS = {
    POOL_CONTRACT_ID: process.env.POOL_CONTRACT_ID || 'CD46MYYXHQNLGGAGJBMQWMIZOGZ6VXOFLGMCJID343MRWNW3TGJWJ5IC',
    REWARD_CONTRACT_ID: process.env.REWARD_CONTRACT_ID || 'CA3V4PKWWORJTAPCSB7RFG6EI6NB6SFLPUHBTOMZA25BRCSJ3M3WQ5C3',
    USDC_CONTRACT_ID: process.env.USDC_CONTRACT_ID || 'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYQS'
}

// USDC Asset on Stellar Testnet
export const USDC_ASSET = new Asset(
    'USDC',
    'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' // Testnet USDC issuer
)

// Native XLM Asset
export const XLM_ASSET = Asset.native()

// Admin keypair (for contract operations)
let adminKeypair = null
if (process.env.ADMIN_SECRET_KEY) {
    try {
        adminKeypair = Keypair.fromSecret(process.env.ADMIN_SECRET_KEY)
    } catch (error) {
        console.warn('Invalid admin secret key')
    }
}

export const getAdminKeypair = () => {
    if (!adminKeypair) {
        throw new Error('Admin account not configured')
    }
    return adminKeypair
}

// Funding account keypair (for demo purposes)
let fundingKeypair = null
if (process.env.STELLAR_FUNDING_SECRET) {
    try {
        fundingKeypair = Keypair.fromSecret(process.env.STELLAR_FUNDING_SECRET)
    } catch (error) {
        console.warn('Invalid funding account secret key')
    }
}

export const getFundingKeypair = () => {
    if (!fundingKeypair) {
        throw new Error('Funding account not configured')
    }
    return fundingKeypair
}

// Test Stellar connection
export const testStellarConnection = async () => {
    try {
        // Test Horizon connection
        console.log('✅ Stellar Horizon connection configured')
        console.log(`📡 Connected to: ${STELLAR_CONFIG.horizonUrl}`)

        // Test Soroban RPC connection
        const health = await sorobanServer.getHealth()
        console.log('✅ Soroban RPC connection successful')
        console.log(`🔗 RPC Status: ${health.status}`)

        return true
    } catch (error) {
        console.error('❌ Stellar connection failed:', error.message)
        return false
    }
}