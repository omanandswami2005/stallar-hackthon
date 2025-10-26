/**
 * Soroban Contract Service
 * Handles all interactions with deployed Soroban smart contracts
 */

import {
    Contract,
    SorobanRpc,
    TransactionBuilder,
    Networks,
    BASE_FEE,
    TimeoutInfinite,
    xdr,
    scValToNative,
    nativeToScVal,
    Address
} from '@stellar/stellar-sdk'
import { sorobanServer, STELLAR_CONFIG, CONTRACTS, getAdminKeypair } from '../config/stellar.js'

class SorobanContractService {
    constructor() {
        this.server = sorobanServer
        this.networkPassphrase = STELLAR_CONFIG.networkPassphrase
        this.poolContractId = CONTRACTS.POOL_CONTRACT_ID
        this.rewardContractId = CONTRACTS.REWARD_CONTRACT_ID
        this.usdcContractId = CONTRACTS.USDC_CONTRACT_ID

        console.log('🔗 Soroban Contract Service initialized')
        console.log(`📦 Pool Contract: ${this.poolContractId}`)
        console.log(`🎁 Reward Contract: ${this.rewardContractId}`)
        console.log(`💰 USDC Contract: ${this.usdcContractId}`)
    }

    /**
     * Invoke a contract function
     * @param {string} contractId - Contract address
     * @param {string} method - Function name to call
     * @param {Array} params - Function parameters as ScVals
     * @param {Keypair} sourceKeypair - Transaction signer
     * @returns {Promise<Object>} Transaction result
     */
    async invokeContract(contractId, method, params = [], sourceKeypair) {
        try {
            // Load source account
            const sourceAccount = await this.server.getAccount(sourceKeypair.publicKey())

            // Create contract instance
            const contract = new Contract(contractId)

            // Build transaction
            let transaction = new TransactionBuilder(sourceAccount, {
                fee: BASE_FEE,
                networkPassphrase: this.networkPassphrase,
            })
                .addOperation(contract.call(method, ...params))
                .setTimeout(TimeoutInfinite)
                .build()

            // Simulate transaction
            const simulated = await this.server.simulateTransaction(transaction)

            if (SorobanRpc.Api.isSimulationError(simulated)) {
                throw new Error(`Simulation failed: ${simulated.error}`)
            }

            // Prepare and sign transaction
            const prepared = SorobanRpc.assembleTransaction(transaction, simulated)
            prepared.sign(sourceKeypair)

            // Submit transaction
            const sendResponse = await this.server.sendTransaction(prepared)

            if (sendResponse.status === 'ERROR') {
                throw new Error(`Transaction failed: ${sendResponse.errorResult}`)
            }

            // Wait for transaction to be included in ledger
            let getResponse = await this.server.getTransaction(sendResponse.hash)

            // Poll for result
            while (getResponse.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND) {
                await new Promise(resolve => setTimeout(resolve, 1000))
                getResponse = await this.server.getTransaction(sendResponse.hash)
            }

            if (getResponse.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
                // Parse result if exists
                let result = null
                if (getResponse.returnValue) {
                    result = scValToNative(getResponse.returnValue)
                }

                return {
                    success: true,
                    hash: sendResponse.hash,
                    result,
                    ledger: getResponse.ledger
                }
            } else {
                throw new Error(`Transaction failed with status: ${getResponse.status}`)
            }

        } catch (error) {
            console.error(`Contract invocation error:`, error)
            return {
                success: false,
                error: error.message
            }
        }
    }

    // ==================== POOL CONTRACT METHODS ====================

    /**
     * Create a new scholarship pool
     */
    async createPool(poolId, creator, targetAmount, title, description, creatorKeypair) {
        try {
            const params = [
                nativeToScVal(poolId, { type: 'bytes' }),
                new Address(creator).toScVal(),
                nativeToScVal(targetAmount, { type: 'i128' }),
                nativeToScVal(title, { type: 'string' }),
                nativeToScVal(description, { type: 'string' })
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'create_pool',
                params,
                creatorKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Deposit funds to a pool
     */
    async depositToPool(poolId, contributor, amount, contributorKeypair) {
        try {
            const params = [
                nativeToScVal(poolId, { type: 'bytes' }),
                new Address(contributor).toScVal(),
                nativeToScVal(amount, { type: 'i128' })
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'deposit',
                params,
                contributorKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get pool balance
     */
    async getPoolBalance(poolId) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                nativeToScVal(poolId, { type: 'bytes' })
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'get_balance',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get pool information
     */
    async getPoolInfo(poolId) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                nativeToScVal(poolId, { type: 'bytes' })
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'get_pool_info',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get pool contributors
     */
    async getPoolContributors(poolId) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                nativeToScVal(poolId, { type: 'bytes' })
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'get_contributors',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Withdraw from pool (admin only)
     */
    async withdrawFromPool(poolId, amount, recipient) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                nativeToScVal(poolId, { type: 'bytes' }),
                nativeToScVal(amount, { type: 'i128' }),
                new Address(recipient).toScVal()
            ]

            const result = await this.invokeContract(
                this.poolContractId,
                'withdraw',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    // ==================== REWARD CONTRACT METHODS ====================

    /**
     * Distribute reward to student for quiz completion
     */
    async distributeReward(student, quizId, score, poolId) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                new Address(student).toScVal(),
                nativeToScVal(quizId, { type: 'bytes' }),
                nativeToScVal(score, { type: 'u32' }),
                nativeToScVal(poolId, { type: 'bytes' })
            ]

            const result = await this.invokeContract(
                this.rewardContractId,
                'distribute_reward',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Check if student is eligible for reward
     */
    async validateEligibility(student, quizId, score) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                new Address(student).toScVal(),
                nativeToScVal(quizId, { type: 'bytes' }),
                nativeToScVal(score, { type: 'u32' })
            ]

            const result = await this.invokeContract(
                this.rewardContractId,
                'validate_eligibility',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Check if student has claimed reward for quiz
     */
    async hasClaimedReward(student, quizId) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                new Address(student).toScVal(),
                nativeToScVal(quizId, { type: 'bytes' })
            ]

            const result = await this.invokeContract(
                this.rewardContractId,
                'has_claimed_reward',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get reward history
     */
    async getRewardHistory() {
        try {
            const adminKeypair = getAdminKeypair()

            const result = await this.invokeContract(
                this.rewardContractId,
                'get_reward_history',
                [],
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get student rewards
     */
    async getStudentRewards(student) {
        try {
            const adminKeypair = getAdminKeypair()
            const params = [
                new Address(student).toScVal()
            ]

            const result = await this.invokeContract(
                this.rewardContractId,
                'get_student_rewards',
                params,
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get total rewards distributed
     */
    async getTotalRewardsDistributed() {
        try {
            const adminKeypair = getAdminKeypair()

            const result = await this.invokeContract(
                this.rewardContractId,
                'get_total_rewards_distributed',
                [],
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }

    /**
     * Get reward configuration
     */
    async getConfig() {
        try {
            const adminKeypair = getAdminKeypair()

            const result = await this.invokeContract(
                this.rewardContractId,
                'get_config',
                [],
                adminKeypair
            )

            return result
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    }
}

// Export singleton instance
export default new SorobanContractService()
