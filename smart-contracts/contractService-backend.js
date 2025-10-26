/**
 * Contract Service - Backend Integration with Smart Contracts
 * Copy this file to: backend/services/contractService.js
 */

import sorobanService from './sorobanService.js'
import crypto from 'crypto'

class ContractService {
    constructor() {
        this.soroban = sorobanService
        console.log('✅ Contract Service initialized')
    }

    generatePoolId(creatorWallet, poolName) {
        const data = `${creatorWallet}-${poolName}-${Date.now()}`
        return crypto.createHash('sha256').update(data).digest('hex').substring(0, 32)
    }

    generateQuizId(quizTitle) {
        const data = `${quizTitle}-${Date.now()}`
        return crypto.createHash('sha256').update(data).digest('hex').substring(0, 32)
    }

    async createScholarshipPool(poolData, creatorKeypair) {
        try {
            const poolId = this.generatePoolId(poolData.creatorWallet, poolData.name)
            const targetAmountStroops = Math.floor(poolData.targetAmount * 10000000)
            
            const result = await this.soroban.createPool(
                poolId,
                poolData.creatorWallet,
                targetAmountStroops,
                poolData.name,
                poolData.description || '',
                creatorKeypair
            )

            return {
                success: result.success,
                data: result.success ? {
                    poolId,
                    transactionHash: result.hash,
                    ledger: result.ledger
                } : null,
                error: result.error
            }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    async getPoolBalance(poolId) {
        try {
            const result = await this.soroban.getPoolBalance(poolId)
            if (result.success && result.result !== null) {
                return {
                    success: true,
                    data: {
                        balance: result.result,
                        balanceUSDC: result.result / 10000000,
                        poolId
                    }
                }
            }
            return result
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    async distributeQuizReward(studentWallet, quizId, score, poolId = null) {
        try {
            const quizIdHash = quizId.length === 32 ? quizId : this.generateQuizId(quizId)
            const poolIdHash = poolId || this.generatePoolId('default', 'general')
            
            const result = await this.soroban.distributeReward(
                studentWallet,
                quizIdHash,
                score,
                poolIdHash
            )

            return {
                success: result.success,
                data: result.success ? {
                    transactionHash: result.hash,
                    student: studentWallet,
                    score
                } : null,
                error: result.error
            }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }

    async healthCheck() {
        try {
            const config = await this.soroban.getConfig()
            return {
                success: true,
                data: {
                    contracts: {
                        pool: process.env.POOL_CONTRACT_ID,
                        reward: process.env.REWARD_CONTRACT_ID
                    }
                }
            }
        } catch (error) {
            return { success: false, error: error.message }
        }
    }
}

export default ContractService
