import { Horizon, Networks, Asset } from '@stellar/stellar-sdk'
import { isConnected, getAddress, getNetwork } from '@stellar/freighter-api'

// Stellar configuration
export const STELLAR_CONFIG = {
    network: import.meta.env.VITE_STELLAR_NETWORK || 'testnet',
    horizonUrl: import.meta.env.VITE_STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org',
    sorobanRpcUrl: import.meta.env.VITE_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org',
    networkPassphrase: Networks.TESTNET,
    quizRewardAmount: import.meta.env.VITE_QUIZ_REWARD_AMOUNT || '0.5'
}

// Smart Contract IDs (Deployed on Testnet)
export const CONTRACTS = {
    POOL_CONTRACT_ID: import.meta.env.VITE_POOL_CONTRACT_ID || 'CANGCYAX4464RPYOGIDGV6V7YAMYSJNIR7P2ADS2WZLRC74IFIWKISDU',
    REWARD_CONTRACT_ID: import.meta.env.VITE_REWARD_CONTRACT_ID || 'CDFILCJXICCF6R7CFETV4AREXAE434AALFD265T7FQFJVVE76FJEXUD7',
    USDC_CONTRACT_ID: import.meta.env.VITE_USDC_CONTRACT_ID || 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA'
}

// Create Horizon server instance
export const server = new Horizon.Server(STELLAR_CONFIG.horizonUrl)

// USDC Asset on Stellar Testnet
export const USDC_ASSET = new Asset(
    'USDC',
    'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' // Testnet USDC issuer
)

// Native XLM Asset
export const XLM_ASSET = Asset.native()

// Check if Freighter wallet is available (using official API)
export const isFreighterAvailable = async () => {
    try {
        const result = await isConnected()
        return result.isConnected
    } catch (error) {
        return false
    }
}

// Check if Freighter is connected and allowed
export const checkFreighterConnection = async () => {
    try {
        const connectedResult = await isConnected()

        if (!connectedResult.isConnected) {
            return { isConnected: false }
        }

        const addressResult = await getAddress()

        if (addressResult.error) {
            return { isConnected: true, isAllowed: false }
        }

        const publicKey = addressResult.address

        return {
            isConnected: true,
            isAllowed: !!publicKey,
            publicKey
        }
    } catch (error) {
        console.error('Freighter connection check error:', error)
        return { isConnected: false, error: error.message }
    }
}

// Check if user has allowed the site to connect to Freighter
export const checkFreighterPermission = async () => {
    try {
        const status = await checkFreighterConnection()
        return status.isConnected && status.isAllowed
    } catch (error) {
        return false
    }
}
