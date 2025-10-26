import express from 'express'
import sql from '../config/database.js'
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js'

const router = express.Router()

// Get all scholarship pools
router.get('/', async (req, res, next) => {
    try {
        const { status = 'active', limit = 10, page = 1 } = req.query

        // Fetch pools with pagination
        const offset = (page - 1) * limit
        const pools = await sql`SELECT * FROM scholarship_pools WHERE status = ${status} ORDER BY created_at DESC LIMIT ${parseInt(limit)} OFFSET ${offset}`

        // For total count
        const countRows = await sql`SELECT COUNT(*) as total FROM scholarship_pools WHERE status = ${status}`
        const count = parseInt(countRows[0]?.total || 0)

        // Fetch contributions and creator info per pool
        const poolsWithStats = []
        for (const pool of pools) {
            const contribRows = await sql`SELECT amount FROM pool_contributions WHERE pool_id = ${pool.id}`
            const totalContributions = (contribRows || []).reduce((sum, c) => sum + parseFloat(c.amount || 0), 0)
            const contributorCount = (contribRows || []).length
            const creatorRows = await sql`SELECT id, first_name, last_name, email FROM users WHERE id = ${pool.creator_id}`
            const creator = creatorRows && creatorRows[0]

            poolsWithStats.push({
                ...pool,
                creator: creator || null,
                contributions: contribRows || [],
                totalContributions,
                contributorCount
            })
        }

        res.json({
            pools: poolsWithStats,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count,
                pages: Math.ceil(count / limit)
            }
        })

    } catch (error) {
        next(error)
    }
})

// Get pool by ID
router.get('/:poolId', async (req, res, next) => {
    try {
        const { poolId } = req.params

        const poolRows = await sql`SELECT * FROM scholarship_pools WHERE id = ${poolId}`
        const pool = poolRows && poolRows[0]

        if (!pool) {
            return res.status(404).json({ error: 'Scholarship pool not found', code: 'POOL_NOT_FOUND' })
        }

        // Get contributions with contributor info
        const contributions = await sql`
            SELECT pc.*, u.id AS contributor_id, u.first_name, u.last_name, u.email
            FROM pool_contributions pc
            LEFT JOIN users u ON u.id = pc.contributor_id
            WHERE pc.pool_id = ${poolId}
            ORDER BY pc.created_at DESC
        `

        // Get distributions with recipient info
        const distributions = await sql`
            SELECT sd.*, u.id AS recipient_id, u.first_name, u.last_name, u.email
            FROM scholarship_distributions sd
            LEFT JOIN users u ON u.id = sd.recipient_id
            WHERE sd.pool_id = ${poolId}
            ORDER BY sd.created_at DESC
        `

        const totalContributions = contributions.reduce((sum, contrib) => sum + parseFloat(contrib.amount || 0), 0)
        const totalDistributed = distributions.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0)

        res.json({
            pool: {
                ...pool,
                contributions,
                distributions,
                stats: {
                    totalContributions,
                    totalDistributed,
                    remainingBalance: totalContributions - totalDistributed,
                    contributorCount: contributions.length,
                    recipientCount: distributions.length
                }
            }
        })

    } catch (error) {
        next(error)
    }
})

// Create new scholarship pool
router.post('/', authenticateToken, async (req, res, next) => {
    try {
        const { name, description, targetAmount, distributionCriteria, stellarPublicKey } = req.body

        if (!stellarPublicKey) {
            return res.status(400).json({
                error: 'Stellar public key is required for blockchain integration',
                code: 'MISSING_STELLAR_KEY'
            })
        }

        // First, create the pool on the blockchain
        let blockchainPoolId
        try {
            const contractResult = await contractService.createScholarshipPool({
                creator: stellarPublicKey,
                targetAmount: Math.round(parseFloat(targetAmount) * 10000000), // Convert to stroops (7 decimals for USDC)
                poolId: `pool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            })

            blockchainPoolId = contractResult.poolId
            console.log('Pool created on blockchain:', blockchainPoolId)
        } catch (contractError) {
            console.error('Blockchain pool creation failed:', contractError)
            return res.status(500).json({
                error: 'Failed to create pool on blockchain. Please ensure you have a Stellar wallet connected.',
                code: 'BLOCKCHAIN_CREATION_FAILED',
                details: contractError.message
            })
        }

        // Then, save to database (store fields that exist in the Postgres schema)
        try {
            const inserted = await sql`
                INSERT INTO scholarship_pools (
                    name, 
                    description, 
                    target_amount, 
                    current_balance, 
                    creator_id, 
                    status,
                    blockchain_pool_id
                )
                VALUES (
                    ${name}, 
                    ${description}, 
                    ${targetAmount || 0}, 
                    0, 
                    ${req.user.id}, 
                    'active',
                    ${blockchainPoolId}
                )
                RETURNING *
            `
            const savedPool = inserted && inserted[0]

            res.status(201).json({
                message: 'Scholarship pool created successfully on blockchain and database',
                pool: savedPool,
                blockchainPoolId
            })
        } catch (err) {
            console.error('Database insertion failed:', err)
            return res.status(400).json({
                error: 'Failed to save scholarship pool to database',
                code: 'DB_CREATION_FAILED',
                blockchainPoolId // Return this so frontend knows pool exists on chain
            })
        }

    } catch (error) {
        next(error)
    }
})

// Contribute to pool (supports both blockchain and database-only contributions)
router.post('/:poolId/contribute', authenticateToken, async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { amount, stellar_transaction_id, is_anonymous = false } = req.body

        // Normalize incoming fields - support multiple client payload shapes
        const stellarTx = stellar_transaction_id ?? req.body.transactionHash ?? req.body.transaction_hash ?? null
        const anon = (typeof is_anonymous === 'boolean') ? is_anonymous : (req.body.isAnonymous ?? req.body.is_anonymous ?? false)

        console.log('💰 Contribution request:', {
            poolId,
            amount,
            // show both raw and normalized values for easier debugging
            stellar_transaction_id_raw: stellar_transaction_id,
            stellar_transaction_id: stellarTx,
            is_anonymous_raw: is_anonymous,
            is_anonymous: anon,
            userId: req.user?.id,
            body: req.body
        })

        // Validate amount
        if (!amount || parseFloat(amount) <= 0) {
            console.error('❌ Invalid amount:', amount)
            return res.status(400).json({
                error: 'Invalid amount',
                code: 'INVALID_AMOUNT'
            })
        }

        // Verify pool exists
        const poolRows = await sql`SELECT * FROM scholarship_pools WHERE id = ${poolId}`
        const pool = poolRows && poolRows[0]

        if (!pool) {
            console.error('❌ Pool not found:', poolId)
            return res.status(404).json({ error: 'Scholarship pool not found', code: 'POOL_NOT_FOUND' })
        }

        console.log('✅ Pool found:', { id: pool.id, name: pool.name, status: pool.status })

        if (pool.status !== 'active') {
            console.error('❌ Pool not active:', pool.status)
            return res.status(400).json({ error: 'Pool is not accepting contributions', code: 'POOL_INACTIVE' })
        }

        // If stellar_transaction_id provided, check if already used
        if (stellarTx) {
            const existingContribRows = await sql`SELECT id FROM pool_contributions WHERE stellar_transaction_id = ${stellarTx}`
            if (existingContribRows && existingContribRows.length > 0) {
                console.error('❌ Duplicate transaction:', stellarTx)
                return res.status(400).json({ error: 'Transaction already recorded', code: 'DUPLICATE_TRANSACTION' })
            }
        }

        // Record contribution
        try {
            const inserted = await sql`
                INSERT INTO pool_contributions (pool_id, contributor_id, amount, stellar_transaction_id, is_anonymous)
                VALUES (${poolId}, ${req.user.id}, ${amount}, ${stellarTx}, ${anon})
                RETURNING *
            `
            const contribution = inserted && inserted[0]

            console.log('✅ Contribution recorded:', contribution)

            // Update pool balance
            const newBalance = parseFloat(pool.current_balance || 0) + parseFloat(amount)
            await sql`UPDATE scholarship_pools SET current_balance = ${newBalance} WHERE id = ${poolId}`

            console.log('✅ Pool balance updated:', { oldBalance: pool.current_balance, newBalance })

            res.status(201).json({
                message: 'Contribution recorded successfully',
                contribution,
                newPoolBalance: newBalance
            })
        } catch (err) {
            console.error('❌ Failed to record contribution:', err)
            return res.status(400).json({ error: 'Failed to record contribution', code: 'CONTRIBUTION_FAILED', details: err.message })
        }

    } catch (error) {
        console.error('❌ Contribution route error:', error)
        next(error)
    }
})

// Get pool contributions
router.get('/:poolId/contributions', async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { limit = 10, page = 1 } = req.query

        const offset = (page - 1) * limit
        const contributions = await sql`
            SELECT pc.*, u.id AS contributor_id, u.first_name, u.last_name, u.email
            FROM pool_contributions pc
            LEFT JOIN users u ON u.id = pc.contributor_id
            WHERE pc.pool_id = ${poolId}
            ORDER BY pc.created_at DESC
            LIMIT ${parseInt(limit)} OFFSET ${offset}
        `

        const countRows = await sql`SELECT COUNT(*) as total FROM pool_contributions WHERE pool_id = ${poolId}`
        const total = parseInt(countRows[0]?.total || 0)

        res.json({
            contributions: contributions || [],
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        })

    } catch (error) {
        next(error)
    }
})

// ============================================
// SCHOLARSHIP APPLICATION ENDPOINTS (MVP)
// ============================================

// Apply for scholarship (student only)
router.post('/:poolId/apply', authenticateToken, requireRole('student'), async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { amount_requested, reason } = req.body

        // Validation
        if (!amount_requested || parseFloat(amount_requested) <= 0) {
            return res.status(400).json({
                error: 'Valid amount_requested is required',
                code: 'INVALID_AMOUNT'
            })
        }

        if (!reason || reason.trim().length < 50) {
            return res.status(400).json({
                error: 'Reason must be at least 50 characters',
                code: 'INVALID_REASON'
            })
        }

        // Check pool exists and is active
        const poolRows = await sql`
            SELECT * FROM scholarship_pools 
            WHERE id = ${poolId} AND status = 'active'
        `

        if (poolRows.length === 0) {
            return res.status(404).json({
                error: 'Active pool not found',
                code: 'POOL_NOT_FOUND'
            })
        }

        const pool = poolRows[0]

        // Check if student already applied
        const existingApp = await sql`
            SELECT id FROM scholarship_applications 
            WHERE pool_id = ${poolId} AND student_id = ${req.user.id}
        `

        if (existingApp.length > 0) {
            return res.status(400).json({
                error: 'You have already applied to this pool',
                code: 'DUPLICATE_APPLICATION'
            })
        }

        // Check if amount requested is reasonable (not more than pool balance)
        if (parseFloat(amount_requested) > parseFloat(pool.current_balance || 0)) {
            return res.status(400).json({
                error: 'Amount requested exceeds pool balance',
                code: 'AMOUNT_TOO_HIGH',
                pool_balance: pool.current_balance
            })
        }

        // Create application
        const application = await sql`
            INSERT INTO scholarship_applications (
                pool_id, 
                student_id, 
                amount_requested, 
                reason,
                status
            )
            VALUES (
                ${poolId}, 
                ${req.user.id}, 
                ${amount_requested}, 
                ${reason},
                'pending'
            )
            RETURNING *
        `

        res.status(201).json({
            message: 'Application submitted successfully',
            application: application[0]
        })

    } catch (error) {
        next(error)
    }
})

// Get user's own applications (student)
router.get('/applications/me', authenticateToken, requireRole('student'), async (req, res, next) => {
    try {
        const applications = await sql`
            SELECT 
                sa.*,
                sp.name as pool_name,
                sp.description as pool_description,
                sp.category as pool_category,
                sp.current_balance as pool_balance,
                CASE 
                    WHEN sa.reviewed_by IS NOT NULL 
                    THEN u.first_name || ' ' || u.last_name
                    ELSE NULL
                END as reviewed_by_name
            FROM scholarship_applications sa
            JOIN scholarship_pools sp ON sa.pool_id = sp.id
            LEFT JOIN users u ON sa.reviewed_by = u.id
            WHERE sa.student_id = ${req.user.id}
            ORDER BY sa.created_at DESC
        `

        res.json({
            applications: applications || [],
            total: applications.length
        })

    } catch (error) {
        next(error)
    }
})

// Get pool statistics (public)
router.get('/:poolId/stats', async (req, res, next) => {
    try {
        const { poolId } = req.params

        const stats = await sql`
            SELECT 
                COUNT(DISTINCT pc.id) as total_contributions,
                COUNT(DISTINCT pc.contributor_id) as contributor_count,
                COALESCE(SUM(pc.amount), 0) as total_contributed,
                COUNT(DISTINCT sd.id) as total_distributions,
                COUNT(DISTINCT sd.recipient_id) as recipient_count,
                COALESCE(SUM(sd.amount), 0) as total_distributed,
                COUNT(DISTINCT sa.id) FILTER (WHERE sa.status = 'pending') as pending_applications,
                COUNT(DISTINCT sa.id) FILTER (WHERE sa.status = 'approved') as approved_applications,
                COUNT(DISTINCT sa.id) FILTER (WHERE sa.status = 'rejected') as rejected_applications
            FROM scholarship_pools p
            LEFT JOIN pool_contributions pc ON p.id = pc.pool_id
            LEFT JOIN scholarship_distributions sd ON p.id = sd.pool_id
            LEFT JOIN scholarship_applications sa ON p.id = sa.pool_id
            WHERE p.id = ${poolId}
            GROUP BY p.id
        `

        if (stats.length === 0) {
            return res.status(404).json({
                error: 'Pool not found',
                code: 'POOL_NOT_FOUND'
            })
        }

        res.json(stats[0])

    } catch (error) {
        next(error)
    }
})

// Get user's contributions (authenticated)
router.get('/contributions/me', authenticateToken, async (req, res, next) => {
    try {
        const contributions = await sql`
            SELECT 
                pc.*,
                sp.name as pool_name,
                sp.description as pool_description,
                sp.category as pool_category
            FROM pool_contributions pc
            JOIN scholarship_pools sp ON pc.pool_id = sp.id
            WHERE pc.contributor_id = ${req.user.id}
            ORDER BY pc.created_at DESC
        `

        const totalContributed = contributions.reduce((sum, c) => sum + parseFloat(c.amount || 0), 0)

        res.json({
            contributions: contributions || [],
            total: contributions.length,
            total_amount: totalContributed
        })

    } catch (error) {
        next(error)
    }
})

// Distribute scholarship (admin only)
router.post('/:poolId/distribute', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { recipientId, amount, stellarTransactionId, criteriaMet } = req.body

        // Verify pool and recipient
        const poolRows = await sql`SELECT * FROM scholarship_pools WHERE id = ${poolId}`
        const pool = poolRows && poolRows[0]

        if (!pool) {
            return res.status(404).json({ error: 'Scholarship pool not found', code: 'POOL_NOT_FOUND' })
        }

        const recipientRows = await sql`SELECT * FROM users WHERE id = ${recipientId}`
        const recipient = recipientRows && recipientRows[0]

        if (!recipient) {
            return res.status(404).json({ error: 'Recipient not found', code: 'RECIPIENT_NOT_FOUND' })
        }

        if (parseFloat(amount) > parseFloat(pool.current_balance || 0)) {
            return res.status(400).json({ error: 'Insufficient pool balance', code: 'INSUFFICIENT_BALANCE' })
        }

        // Record distribution
        try {
            const inserted = await sql`
                INSERT INTO scholarship_distributions (pool_id, recipient_id, amount, stellar_transaction_id, distributed_by)
                VALUES (${poolId}, ${recipientId}, ${amount}, ${stellarTransactionId}, ${req.user.id})
                RETURNING *
            `
            const distribution = inserted && inserted[0]

            // Update pool balance
            const newBalance = parseFloat(pool.current_balance || 0) - parseFloat(amount)
            await sql`UPDATE scholarship_pools SET current_balance = ${newBalance} WHERE id = ${poolId}`

            res.status(201).json({ message: 'Scholarship distributed successfully', distribution, newPoolBalance: newBalance })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to record distribution', code: 'DISTRIBUTION_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Get user's contributions
router.get('/contributions/my', authenticateToken, async (req, res, next) => {
    try {
        const contributions = await sql`
                SELECT pc.*, p.id AS pool_id, p.name AS pool_name, p.description AS pool_description
                FROM pool_contributions pc
                LEFT JOIN scholarship_pools p ON p.id = pc.pool_id
                WHERE pc.contributor_id = ${req.user.id}
                ORDER BY pc.created_at DESC
            `

        res.json({ contributions: contributions || [] })
    } catch (error) {
        next(error)
    }
})

// Get user's received scholarships
router.get('/scholarships/my', authenticateToken, async (req, res, next) => {
    try {
        const scholarships = await sql`
                SELECT sd.*, p.id AS pool_id, p.name AS pool_name, p.description AS pool_description
                FROM scholarship_distributions sd
                LEFT JOIN scholarship_pools p ON p.id = sd.pool_id
                WHERE sd.recipient_id = ${req.user.id}
                ORDER BY sd.created_at DESC
            `

        res.json({ scholarships: scholarships || [] })
    } catch (error) {
        next(error)
    }
})

// Update pool status (admin only)
router.patch('/:poolId/status', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { status } = req.body

        if (!['active', 'paused', 'completed'].includes(status)) {
            return res.status(400).json({
                error: 'Invalid status. Must be active, paused, or completed',
                code: 'INVALID_STATUS'
            })
        }

        try {
            const updatedRows = await sql`
                UPDATE scholarship_pools
                SET status = ${status}, updated_at = NOW()
                WHERE id = ${poolId}
                RETURNING *
            `
            const updated = updatedRows && updatedRows[0]
            res.json({ message: 'Pool status updated successfully', pool: updated })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to update pool status', code: 'UPDATE_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// ============================================
// SCHOLARSHIP APPLICATION ENDPOINTS
// ============================================

// Get all scholarship applications (Admin only)
router.get('/:poolId/applications', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { poolId } = req.params
        const { status } = req.query // Filter by status: pending, approved, rejected

        try {
            const applications = await sql`
                SELECT a.*, 
                       s.id AS student_id, s.first_name AS student_first_name, s.last_name AS student_last_name, s.email AS student_email, s.institution AS student_institution, s.major AS student_major,
                       p.id AS pool_id, p.name AS pool_name, p.reward_amount,
                       r.id AS reviewer_id, r.first_name AS reviewer_first_name, r.last_name AS reviewer_last_name, r.email AS reviewer_email
                FROM scholarship_applications a
                LEFT JOIN users s ON s.id = a.student_id
                LEFT JOIN scholarship_pools p ON p.id = a.pool_id
                LEFT JOIN users r ON r.id = a.reviewed_by
                WHERE a.pool_id = ${poolId}
                ${status ? sql`AND a.status = ${status}` : sql``}
                ORDER BY a.applied_at DESC
            `
            res.json({ applications: applications || [], count: applications.length })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to fetch applications', code: 'FETCH_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Approve or Reject scholarship application (Admin only)
router.post('/:poolId/applications/:applicationId/review', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { poolId, applicationId } = req.params
        const { status, amountAwarded, reviewNotes } = req.body

        // Validate status
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                error: 'Invalid status. Must be "approved" or "rejected"',
                code: 'INVALID_STATUS'
            })
        }

        // Get application details
        const application = (await sql`
            SELECT a.*, p.*, s.*
            FROM scholarship_applications a
            LEFT JOIN scholarship_pools p ON p.id = a.pool_id
            LEFT JOIN users s ON s.id = a.student_id
            WHERE a.id = ${applicationId} AND a.pool_id = ${poolId}
        `)[0]

        if (!application) {
            return res.status(404).json({ error: 'Application not found', code: 'APPLICATION_NOT_FOUND' })
        }

        if (application.status !== 'pending') {
            return res.status(400).json({ error: `Application already ${application.status}`, code: 'APPLICATION_ALREADY_REVIEWED' })
        }

        // For approved applications, validate amount
        let finalAmount = 0
        if (status === 'approved') {
            if (!amountAwarded || amountAwarded <= 0) {
                return res.status(400).json({ error: 'Amount awarded must be greater than 0 for approved applications', code: 'INVALID_AMOUNT' })
            }

            // Check if pool has sufficient balance (use current_balance)
            if (parseFloat(amountAwarded) > parseFloat(application.current_balance || 0)) {
                return res.status(400).json({ error: 'Insufficient pool balance', code: 'INSUFFICIENT_BALANCE' })
            }

            finalAmount = parseFloat(amountAwarded)
        }

        // Update application status
        let updatedApp
        try {
            const updatedRows = await sql`
                UPDATE scholarship_applications
                SET status = ${status}, amount_awarded = ${finalAmount}, reviewed_by = ${req.user.id}, reviewed_at = NOW(), review_notes = ${reviewNotes || null}
                WHERE id = ${applicationId}
                RETURNING *
            `
            updatedApp = updatedRows && updatedRows[0]
        } catch (err) {
            return res.status(400).json({ error: 'Failed to update application', code: 'UPDATE_FAILED', details: err.message })
        }

        // If approved, distribute scholarship funds via blockchain
        let transactionHash = null
        if (status === 'approved' && application.student.stellar_address) {
            try {
                console.log('💰 Distributing scholarship to student:', { poolId: application.blockchain_pool_id, recipient: application.stellar_address, amount: finalAmount })

                const txHash = await contractService.distributeScholarship({ poolId: application.blockchain_pool_id, recipient: application.stellar_address, amount: Math.round(finalAmount * 10000000) })
                transactionHash = txHash

                // Update pool current balance
                await sql`UPDATE scholarship_pools SET current_balance = ${parseFloat(application.current_balance || 0) - finalAmount} WHERE id = ${poolId}`

                // Record transaction (best-effort, table may not exist)
                try {
                    await sql`
                        INSERT INTO transactions (user_id, transaction_type, amount, stellar_transaction_id, related_id, status, completed_at)
                        VALUES (${application.student_id}, 'scholarship', ${finalAmount}, ${transactionHash}, ${applicationId}, 'completed', NOW())
                    `
                } catch (txErr) {
                    console.warn('Could not record transaction row (table may be missing):', txErr.message)
                }

                console.log('✅ Scholarship distributed successfully:', transactionHash)

            } catch (contractError) {
                console.error('❌ Blockchain distribution failed:', contractError)

                // Rollback application approval
                await sql`UPDATE scholarship_applications SET status = 'pending', amount_awarded = NULL, reviewed_by = NULL, reviewed_at = NULL WHERE id = ${applicationId}`
                return res.status(500).json({ error: 'Failed to distribute scholarship on blockchain', code: 'BLOCKCHAIN_DISTRIBUTION_FAILED', details: contractError.message })
            }
        } else if (status === 'approved' && !application.student.stellar_address) {
            console.warn('⚠️ Student approved but no Stellar wallet address')
        }

        res.json({
            message: `Application ${status} successfully`,
            application: updatedApp,
            transactionHash,
            stellarExplorerUrl: transactionHash
                ? `https://stellar.expert/explorer/testnet/tx/${transactionHash}`
                : null
        })

    } catch (error) {
        next(error)
    }
})

export default router