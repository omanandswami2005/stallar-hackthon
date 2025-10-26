import express from 'express'
import {
    TransactionBuilder,
    Operation,
    Memo,
    Keypair
} from '@stellar/stellar-sdk'
import { server, STELLAR_CONFIG, USDC_ASSET, XLM_ASSET, getFundingKeypair } from '../config/stellar.js'
import sql from '../config/database.js'
import { authenticateToken, requireRole } from '../middleware/auth.js'

const router = express.Router()

// Validate Stellar address
const validateStellarAddress = (address) => {
    if (!address) return false
    const stellarRegex = /^G[A-Z2-7]{55}$/
    return stellarRegex.test(address)
}

// Get account balance
router.get('/balance/:address', async (req, res, next) => {
    try {
        const { address } = req.params

        if (!validateStellarAddress(address)) {
            return res.status(400).json({
                error: 'Invalid Stellar address',
                code: 'INVALID_ADDRESS'
            })
        }

        const account = await server.loadAccount(address)

        const balances = account.balances.map(balance => ({
            asset: balance.asset_type === 'native' ? 'XLM' : `${balance.asset_code}:${balance.asset_issuer}`,
            balance: balance.balance,
            assetType: balance.asset_type,
            assetCode: balance.asset_code,
            assetIssuer: balance.asset_issuer
        }))

        res.json({
            address,
            balances
        })

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                error: 'Account not found or not funded',
                code: 'ACCOUNT_NOT_FOUND'
            })
        }
        next(error)
    }
})

// Get transaction history
router.get('/transactions/:address', async (req, res, next) => {
    try {
        const { address } = req.params
        const { limit = 10 } = req.query

        if (!validateStellarAddress(address)) {
            return res.status(400).json({
                error: 'Invalid Stellar address',
                code: 'INVALID_ADDRESS'
            })
        }

        const transactions = await server
            .transactions()
            .forAccount(address)
            .limit(parseInt(limit))
            .order('desc')
            .call()

        res.json({
            address,
            transactions: transactions.records
        })

    } catch (error) {
        next(error)
    }
})

// Send quiz reward (internal use)
router.post('/send-quiz-reward', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { attemptId, recipientAddress } = req.body

        if (!validateStellarAddress(recipientAddress)) {
            return res.status(400).json({
                error: 'Invalid recipient address',
                code: 'INVALID_ADDRESS'
            })
        }

        // Get quiz attempt details (join to get quiz reward amount)
        const attempts = await sql`
            SELECT qa.*, q.reward_amount
            FROM quiz_attempts qa
            LEFT JOIN quizzes q ON q.id = qa.quiz_id
            WHERE qa.id = ${attemptId}
        `
        const attempt = attempts && attempts[0]

        if (!attempt) {
            return res.status(404).json({ error: 'Quiz attempt not found', code: 'ATTEMPT_NOT_FOUND' })
        }

        if (!attempt.passed) {
            return res.status(400).json({ error: 'Quiz was not passed', code: 'QUIZ_NOT_PASSED' })
        }

        if (attempt.reward_paid) {
            return res.status(400).json({ error: 'Reward already paid', code: 'REWARD_ALREADY_PAID' })
        }

        // Send payment
        const fundingKeypair = getFundingKeypair()
        const account = await server.loadAccount(fundingKeypair.publicKey())
        const fee = await server.fetchBaseFee()

        const transaction = new TransactionBuilder(account, {
            fee,
            networkPassphrase: STELLAR_CONFIG.networkPassphrase
        })
            .addOperation(
                Operation.payment({
                    destination: recipientAddress,
                    asset: USDC_ASSET,
                    amount: attempt.quiz.reward_amount.toString()
                })
            )
            .addMemo(Memo.text('Quiz completion reward'))
            .setTimeout(30)
            .build()

        transaction.sign(fundingKeypair)

        const result = await server.submitTransaction(transaction)

        // Update attempt record
        await sql`UPDATE quiz_attempts SET reward_paid = true, stellar_transaction_id = ${result.hash} WHERE id = ${attemptId}`

        res.json({
            message: 'Quiz reward sent successfully',
            transactionHash: result.hash,
            amount: attempt.quiz.reward_amount
        })

    } catch (error) {
        next(error)
    }
})

// Create trustline for USDC
router.post('/create-trustline', async (req, res, next) => {
    try {
        const { publicKey } = req.body

        if (!validateStellarAddress(publicKey)) {
            return res.status(400).json({
                error: 'Invalid Stellar address',
                code: 'INVALID_ADDRESS'
            })
        }

        // Load account to check if trustline already exists
        const account = await server.loadAccount(publicKey)

        const usdcTrustline = account.balances.find(balance =>
            balance.asset_code === 'USDC' &&
            balance.asset_issuer === USDC_ASSET.getIssuer()
        )

        if (usdcTrustline) {
            return res.json({
                message: 'USDC trustline already exists',
                trustlineExists: true
            })
        }

        // Return transaction XDR for client to sign
        const fee = await server.fetchBaseFee()

        const transaction = new TransactionBuilder(account, {
            fee,
            networkPassphrase: STELLAR_CONFIG.networkPassphrase
        })
            .addOperation(
                Operation.changeTrust({
                    asset: USDC_ASSET
                })
            )
            .setTimeout(30)
            .build()

        res.json({
            message: 'Trustline transaction ready for signing',
            transactionXDR: transaction.toXDR(),
            trustlineExists: false
        })

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                error: 'Account not found or not funded',
                code: 'ACCOUNT_NOT_FOUND'
            })
        }
        next(error)
    }
})

// Validate transaction
router.post('/validate-transaction', async (req, res, next) => {
    try {
        const { transactionHash } = req.body

        if (!transactionHash) {
            return res.status(400).json({
                error: 'Transaction hash is required',
                code: 'MISSING_TRANSACTION_HASH'
            })
        }

        const transaction = await server.transactions().transaction(transactionHash).call()

        res.json({
            valid: true,
            transaction: {
                hash: transaction.hash,
                ledger: transaction.ledger,
                createdAt: transaction.created_at,
                successful: transaction.successful,
                operationCount: transaction.operation_count
            }
        })

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                error: 'Transaction not found',
                code: 'TRANSACTION_NOT_FOUND',
                valid: false
            })
        }
        next(error)
    }
})

// Get network info
router.get('/network-info', async (req, res, next) => {
    try {
        const serverInfo = await server.serverInfo()

        res.json({
            network: STELLAR_CONFIG.network,
            horizonUrl: STELLAR_CONFIG.horizonUrl,
            networkPassphrase: serverInfo.network_passphrase,
            protocolVersion: serverInfo.protocol_version,
            coreVersion: serverInfo.core_version
        })

    } catch (error) {
        next(error)
    }
})

// Fund account (testnet only - for demo purposes)
router.post('/fund-account', async (req, res, next) => {
    try {
        if (STELLAR_CONFIG.network !== 'testnet') {
            return res.status(403).json({
                error: 'Account funding only available on testnet',
                code: 'MAINNET_FUNDING_DISABLED'
            })
        }

        const { address } = req.body

        if (!validateStellarAddress(address)) {
            return res.status(400).json({
                error: 'Invalid Stellar address',
                code: 'INVALID_ADDRESS'
            })
        }

        // Use Friendbot to fund account
        const response = await fetch(`https://friendbot.stellar.org?addr=${address}`)

        if (!response.ok) {
            throw new Error('Friendbot funding failed')
        }

        const result = await response.json()

        res.json({
            message: 'Account funded successfully',
            transactionHash: result.hash
        })

    } catch (error) {
        next(error)
    }
})

export default router