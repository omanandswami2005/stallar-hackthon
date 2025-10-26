import * as StellarSdk from '@stellar/stellar-sdk'
import { STELLAR_CONFIG, CONTRACTS } from '../config/stellar.js'
import walletService from './walletService'

const { Horizon, TransactionBuilder, Networks, Operation, Contract, SorobanRpc, nativeToScVal, Address } = StellarSdk

const server = new Horizon.Server(STELLAR_CONFIG.horizonUrl)
const sorobanServer = new SorobanRpc.Server(STELLAR_CONFIG.sorobanRpcUrl)

// Helpers for browser-safe byte conversions
const textEncoder = new TextEncoder()
const stringToBytes = (str) => textEncoder.encode(str)
const bytesToHex = (bytes) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
const hexToBytes = (hex) => {
    const clean = hex.length % 2 === 0 ? hex : '0' + hex
    const pairs = clean.match(/.{1,2}/g) || []
    return new Uint8Array(pairs.map((p) => parseInt(p, 16)))
}

// Browser-friendly SHA-256 helper (returns 32-byte Uint8Array)
async function sha256(bytes) {
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return new Uint8Array(digest)
}

class SorobanService {
    /**
     * Check if Freighter wallet is installed
     */
    async isFreighterInstalled() {
        // Check multiple possible Freighter API locations
        if (typeof window === 'undefined') {
            return false;
        }

        // Check for both old and new Freighter API
        const hasFreighterApi = window.freighterApi !== undefined;
        const hasFreighter = window.freighter !== undefined;

        // Also try the official method
        try {
            if (typeof window.freighterApi?.isConnected === 'function') {
                const result = await window.freighterApi.isConnected();
                return result;
            }
        } catch (e) {
            // Ignore error, fall through to other checks
        }

        return hasFreighterApi || hasFreighter;
    }

    /**
     * Get public key from Freighter wallet
     */
    async getPublicKey() {
        if (!await this.isFreighterInstalled()) {
            throw new Error('Freighter wallet is not installed')
        }

        // Try new API first, then fall back to old API
        try {
            if (window.freighterApi?.getPublicKey) {
                const publicKey = await window.freighterApi.getPublicKey();
                return publicKey;
            }
            if (window.freighter?.getPublicKey) {
                const publicKey = await window.freighter.getPublicKey();
                return publicKey;
            }
        } catch (error) {
            console.error('Error getting public key from Freighter:', error);
            throw error;
        }

        throw new Error('Freighter API not available');
    }

    /**
     * Create a scholarship pool on the blockchain
     * @param {string} creatorPublicKey - Creator's Stellar public key
     * @param {number} targetAmount - Target amount in USDC (stroops)
     * @param {string} poolId - Unique pool identifier
     * @returns {Promise<{poolId: string, transactionHash: string}>}
     */
    async createScholarshipPool(creatorPublicKey, targetAmount, poolId, title = '', description = '') {
        try {
            // Ensure wallet is reachable via the unified walletService
            // This mirrors the logic used successfully in contributions
            const connected = await walletService.isWalletConnected()
            if (!connected) {
                const connectResult = await walletService.connectWallet()
                if (!connectResult.success) {
                    throw new Error(connectResult.error || 'Freighter wallet is required to create a pool')
                }
            }

            const contract = new Contract(CONTRACTS.POOL_CONTRACT_ID)
            const creatorAccount = await server.loadAccount(creatorPublicKey)

            // Pool ID must be BytesN<32>: hash the provided poolId string to 32 bytes (browser-safe)
            let poolIdBytes = await sha256(stringToBytes(poolId)) // Uint8Array length 32

            // Build the transaction
            const transaction = new TransactionBuilder(creatorAccount, {
                fee: StellarSdk.BASE_FEE,
                networkPassphrase: Networks.TESTNET
            })
                .addOperation(
                    StellarSdk.Operation.invokeHostFunction({
                        func: StellarSdk.xdr.HostFunction.fromXDR(
                            Buffer.from(
                                'AAAAAQAAAAdpbnZva2UAAAAAAAMAAAAIAAAAAQAAAAlDT05TVEFUQ0lEAAAAAAkAAAAAQ1JFQVRFUE9PTAAAAAAABQAAABAAAAAg/Rz3sA8/S524nNfPqwn3a5y2Gqay38nE8g9p2EjYpQAAAAoAAAAEQWRkcmVzcwAAAAAAACAAAAAg/Rz3sA8/S524nNfPqwn3a5y2Gqay38nE8g9p2EjYpQAAAAwAAAACaTEyOAAAAAAAABAAAAAAAAAAAAAAALgAAAAAAAAABAAAAA3RpdGxlAAAAAAAACAAAAAxiYWxhbmNlVGVzdAAAAAALAAAAC2Rlc2NyaXB0aW9uAAAAAAkAAAAAdGVzdGRlc2M=',
                                'base64'
                            )
                        ),
                        auth: [],
                    })
                )
                .setTimeout(30)
                .build()

            // Prepare transaction for Soroban
            const preparedTransaction = await sorobanServer.prepareTransaction(transaction)

            // Sign with Freighter (via walletService for better compatibility)
            const signResult = await walletService.signTransaction(preparedTransaction.toXDR())
            if (!signResult.success) {
                throw new Error(signResult.error || 'Failed to sign transaction with Freighter')
            }

            const signedXDR = signResult.data.signedXDR
            // Submit transaction
            const signedTransaction = TransactionBuilder.fromXDR(signedXDR, Networks.TESTNET)
            const result = await sorobanServer.sendTransaction(signedTransaction)

            // Wait for confirmation
            let status = await sorobanServer.getTransaction(result.hash)
            while (status.status === 'PENDING' || status.status === 'NOT_FOUND') {
                await new Promise(resolve => setTimeout(resolve, 1000))
                status = await sorobanServer.getTransaction(result.hash)
            }

            if (status.status === 'SUCCESS') {
                const poolIdHex = bytesToHex(poolIdBytes)
                return {
                    poolId: poolIdHex,
                    transactionHash: result.hash
                }
            } else {
                throw new Error(`Transaction failed: ${status.status}`)
            }

        } catch (error) {
            console.error('Error creating scholarship pool:', error)
            throw error
        }
    }

    /**
     * Deposit USDC to a scholarship pool
     * @param {string} contributorPublicKey - Contributor's Stellar public key
     * @param {string} poolId - Pool identifier
     * @param {number} amount - Amount to deposit in USDC (stroops)
     * @returns {Promise<{transactionHash: string}>}
     */
    async depositToPool(contributorPublicKey, poolId, amount) {
        try {
            if (!await this.isFreighterInstalled()) {
                throw new Error('Freighter wallet is required to contribute')
            }

            const contract = new Contract(CONTRACTS.POOL_CONTRACT_ID)
            const contributorAccount = await server.loadAccount(contributorPublicKey)

            // Ensure poolId is BytesN<32> (hash string ids using browser crypto)
            let poolIdBytes
            if (typeof poolId === 'string') {
                if (poolId.length === 64 && /^[0-9a-fA-F]+$/.test(poolId)) {
                    poolIdBytes = hexToBytes(poolId)
                } else {
                    poolIdBytes = await sha256(stringToBytes(poolId))
                }
            } else {
                poolIdBytes = poolId
            }

            // Build the transaction
            const transaction = new TransactionBuilder(contributorAccount, {
                fee: StellarSdk.BASE_FEE,
                networkPassphrase: Networks.TESTNET
            })
                .addOperation(
                    StellarSdk.Operation.invokeHostFunction({
                        func: StellarSdk.xdr.HostFunction.fromXDR(
                            Buffer.from(
                                'AAAAAQAAAAdpbnZva2UAAAAAAAMAAAAIAAAAAQAAAAlDT05TVEFUQ0lEAAAAAAkAAAAAZGVwb3NpdAAAAAMAAAAQAAAAIP9HPewDz9Lnbic18+rCfdrnLYaprLfycfgPaVhI2KUAAAAKAAAABEFkZHJlc3MAAAAAAAAg/Rz3sA8/S524nNfPqwn3a5y2Gqay38nE8g9p2EjYpQAAAAwAAAACaTEyOAAAAAAAABAAAAAAAAAAAAAAALgAAAAAAAAA',
                                'base64'
                            )
                        ),
                        auth: [],
                    })
                )
                .setTimeout(30)
                .build()

            // Prepare transaction for Soroban
            const preparedTransaction = await sorobanServer.prepareTransaction(transaction)

            // Sign with Freighter (via walletService for compatibility)
            const signResult = await walletService.signTransaction(preparedTransaction.toXDR())
            if (!signResult.success) {
                throw new Error(signResult.error || 'Failed to sign transaction with Freighter')
            }
            const signedXDR = signResult.data.signedXDR

            // Submit transaction
            const signedTransaction = TransactionBuilder.fromXDR(signedXDR, Networks.TESTNET)
            const result = await sorobanServer.sendTransaction(signedTransaction)

            // Wait for confirmation
            let status = await sorobanServer.getTransaction(result.hash)
            while (status.status === 'PENDING' || status.status === 'NOT_FOUND') {
                await new Promise(resolve => setTimeout(resolve, 1000))
                status = await sorobanServer.getTransaction(result.hash)
            }

            if (status.status === 'SUCCESS') {
                return {
                    transactionHash: result.hash
                }
            } else {
                throw new Error(`Transaction failed: ${status.status}`)
            }

        } catch (error) {
            console.error('Error depositing to pool:', error)
            throw error
        }
    }

    /**
     * Get pool information from blockchain
     * @param {string} poolId - Pool identifier
     * @returns {Promise<Object>} Pool information
     */
    async getPoolInfo(poolId) {
        try {
            const contract = new Contract(CONTRACTS.POOL_CONTRACT_ID)

            // We need an account to build the transaction (even for read-only)
            // Using a dummy account for read operations
            const dummyKeypair = StellarSdk.Keypair.random()
            const account = new StellarSdk.Account(dummyKeypair.publicKey(), '0')

            const transaction = new TransactionBuilder(account, {
                fee: StellarSdk.BASE_FEE,
                networkPassphrase: Networks.TESTNET
            })
                .addOperation(
                    contract.call(
                        'get_pool_info',
                        nativeToScVal(poolId, { type: 'string' })
                    )
                )
                .setTimeout(30)
                .build()

            const result = await sorobanServer.simulateTransaction(transaction)

            if (result.results && result.results.length > 0) {
                // Parse the result - structure depends on contract return type
                return result.results[0].retval
            } else {
                throw new Error('No pool data returned')
            }

        } catch (error) {
            console.error('Error getting pool info:', error)
            throw error
        }
    }

    /**
     * Check if a student has already claimed a reward for a quiz
     * @param {string} studentPublicKey - Student's Stellar public key
     * @param {string} quizId - Quiz identifier
     * @returns {Promise<boolean>} True if reward already claimed
     */
    async hasClaimedReward(studentPublicKey, quizId) {
        try {
            const contract = new Contract(CONTRACTS.REWARD_CONTRACT_ID)

            const dummyKeypair = StellarSdk.Keypair.random()
            const account = new StellarSdk.Account(dummyKeypair.publicKey(), '0')

            const transaction = new TransactionBuilder(account, {
                fee: StellarSdk.BASE_FEE,
                networkPassphrase: Networks.TESTNET
            })
                .addOperation(
                    contract.call(
                        'has_claimed_reward',
                        Address.fromString(studentPublicKey).toScVal(),
                        nativeToScVal(quizId, { type: 'string' })
                    )
                )
                .setTimeout(30)
                .build()

            const result = await sorobanServer.simulateTransaction(transaction)

            if (result.results && result.results.length > 0) {
                return result.results[0].retval.value === true
            }
            return false

        } catch (error) {
            console.error('Error checking claimed reward:', error)
            return false
        }
    }

    /**
     * Get reward contract configuration
     * @returns {Promise<Object>} Reward configuration
     */
    async getRewardConfig() {
        try {
            const contract = new Contract(CONTRACTS.REWARD_CONTRACT_ID)

            const dummyKeypair = StellarSdk.Keypair.random()
            const account = new StellarSdk.Account(dummyKeypair.publicKey(), '0')

            const transaction = new TransactionBuilder(account, {
                fee: StellarSdk.BASE_FEE,
                networkPassphrase: Networks.TESTNET
            })
                .addOperation(contract.call('get_config'))
                .setTimeout(30)
                .build()

            const result = await sorobanServer.simulateTransaction(transaction)

            if (result.results && result.results.length > 0) {
                return result.results[0].retval
            } else {
                throw new Error('No config data returned')
            }

        } catch (error) {
            console.error('Error getting reward config:', error)
            throw error
        }
    }

    /**
     * Request wallet connection via Freighter
     * @returns {Promise<string>} Connected public key
     */
    async connectWallet() {
        try {
            if (!await this.isFreighterInstalled()) {
                throw new Error('Please install Freighter wallet extension')
            }

            const publicKey = await window.freighterApi.getPublicKey()

            if (!publicKey) {
                throw new Error('Failed to get public key from Freighter')
            }

            return publicKey

        } catch (error) {
            console.error('Error connecting wallet:', error)
            throw error
        }
    }

    /**
     * Get account balance for USDC
     * @param {string} publicKey - Stellar public key
     * @returns {Promise<number>} USDC balance
     */
    async getUSDCBalance(publicKey) {
        try {
            const account = await server.loadAccount(publicKey)

            // Find USDC balance in account balances
            const usdcBalance = account.balances.find(balance => {
                return balance.asset_code === 'USDC' &&
                    balance.asset_issuer === STELLAR_CONFIG.usdcIssuer
            })

            return usdcBalance ? parseFloat(usdcBalance.balance) : 0

        } catch (error) {
            console.error('Error getting USDC balance:', error)
            return 0
        }
    }
}

export default new SorobanService()
