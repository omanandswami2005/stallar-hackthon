import express from 'express'
import { authenticateToken, requireRole } from '../middleware/auth.js'
import { getAllUsers, getPendingUsers, verifyUser, deleteUser } from '../config/database.js'
import sql from '../config/database.js'

const router = express.Router()

// Check admin access
router.get('/check-access', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        // If we reach here, the user has admin access (middleware already checked)
        res.json({
            hasAccess: true,
            user: {
                id: req.user.userId,
                email: req.user.email,
                role: req.user.role
            }
        })
    } catch (error) {
        next(error)
    }
})

// Get platform statistics
router.get('/stats', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        // Get user counts
        const users = await getAllUsers()

        // Get quiz stats (using demo data for now since tables might not exist)
        const quizzes = []
        const attempts = []

        // Get pool stats (using demo data for now since tables might not exist)
        const pools = []
        const contributions = []
        const distributions = []

        const stats = {
            users: {
                total: users.length || 0,
                students: users.filter(u => u.role === 'student').length || 0,
                contributors: users.filter(u => u.role === 'contributor').length || 0,
                graduates: users.filter(u => u.role === 'graduate').length || 0,
                admins: users.filter(u => u.role === 'admin').length || 0,
                verified: users.filter(u => u.verified).length || 0,
                unverified: users.filter(u => !u.verified).length || 0
            },
            quizzes: {
                total: quizzes.length || 0,
                totalAttempts: attempts.length || 0,
                passedAttempts: attempts.filter(a => a.passed).length || 0,
                rewardsPaid: attempts.filter(a => a.reward_paid).length || 0
            },
            pools: {
                total: pools.length || 0,
                active: pools.filter(p => p.status === 'active').length || 0,
                totalBalance: pools.reduce((sum, p) => sum + parseFloat(p.current_balance || 0), 0) || 0,
                totalContributions: contributions.reduce((sum, c) => sum + parseFloat(c.amount), 0) || 0,
                totalDistributed: distributions.reduce((sum, d) => sum + parseFloat(d.amount), 0) || 0
            }
        }

        res.json({
            stats
        })

    } catch (error) {
        next(error)
    }
})

// Get recent activity
router.get('/activity', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { limit = 20 } = req.query

        try {
            const limitNum = parseInt(limit)
            const recentUsers = await sql`SELECT id, email, first_name, last_name, role, created_at FROM users ORDER BY created_at DESC LIMIT ${limitNum}`
            const recentAttempts = await sql`SELECT qa.*, u.first_name AS student_first_name, u.last_name AS student_last_name, u.email AS student_email, q.title AS quiz_title FROM quiz_attempts qa LEFT JOIN users u ON u.id = qa.student_id LEFT JOIN quizzes q ON q.id = qa.quiz_id ORDER BY qa.created_at DESC LIMIT ${limitNum}`
            const recentContrib = await sql`SELECT pc.*, u.first_name AS contributor_first_name, u.last_name AS contributor_last_name, u.email AS contributor_email, p.name AS pool_name FROM pool_contributions pc LEFT JOIN users u ON u.id = pc.contributor_id LEFT JOIN scholarship_pools p ON p.id = pc.pool_id ORDER BY pc.created_at DESC LIMIT ${limitNum}`
            const recentDist = await sql`SELECT sd.*, u.first_name AS recipient_first_name, u.last_name AS recipient_last_name, u.email AS recipient_email, p.name AS pool_name FROM scholarship_distributions sd LEFT JOIN users u ON u.id = sd.recipient_id LEFT JOIN scholarship_pools p ON p.id = sd.pool_id ORDER BY sd.created_at DESC LIMIT ${limitNum}`

            res.json({
                activity: {
                    recentUsers: recentUsers || [],
                    recentAttempts: recentAttempts || [],
                    recentContributions: recentContrib || [],
                    recentDistributions: recentDist || []
                }
            })
        } catch (err) {
            return res.status(500).json({ error: 'Failed to fetch activity', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Get users pending verification
router.get('/pending-verification', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const users = await getPendingUsers()

        res.json({
            users
        })

    } catch (error) {
        next(error)
    }
})

// Verify single user
router.put('/verify-user/:userId', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { userId } = req.params
        const { verified = true } = req.body

        // Validate UUID format to avoid DB errors
        const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/
        if (!uuidRegex.test(userId)) {
            return res.status(400).json({
                error: { message: 'Invalid user ID format (expected UUID)' },
                code: 'INVALID_USER_ID'
            })
        }

        const user = await verifyUser(userId, verified)

        if (!user) {
            return res.status(400).json({
                error: { message: 'Failed to update user verification status' }
            })
        }

        res.json({
            message: `User ${verified ? 'verified' : 'unverified'} successfully`,
            data: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                verified: user.verified
            }
        })

    } catch (error) {
        next(error)
    }
})

// Bulk verify users
router.post('/bulk-verify', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { userIds, verified = true } = req.body

        if (!Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({
                error: 'User IDs array is required',
                code: 'INVALID_USER_IDS'
            })
        }

        // Validate UUIDs
        const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/
        const invalidIds = userIds.filter(id => !uuidRegex.test(String(id)))
        if (invalidIds.length > 0) {
            return res.status(400).json({
                error: 'One or more user IDs are invalid (expected UUIDs)',
                code: 'INVALID_USER_ID',
                invalidIds
            })
        }

        try {
            // Build parameterized query for IN clause
            const placeholders = userIds.map((_, i) => `$${i + 1}`).join(',')
            const values = userIds
            const updated = await sql.query(`UPDATE users SET verified = $1, updated_at = NOW() WHERE id = ANY($2::uuid[]) RETURNING *`, [verified, values])
            res.json({ message: `${updated.rows.length} users ${verified ? 'verified' : 'unverified'} successfully`, users: updated.rows })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to update users', code: 'BULK_UPDATE_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Delete user (admin reject action)
router.delete('/users/:userId', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { userId } = req.params
        const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/
        if (!uuidRegex.test(userId)) {
            return res.status(400).json({
                error: { message: 'Invalid user ID format (expected UUID)' },
                code: 'INVALID_USER_ID'
            })
        }

        const deleted = await deleteUser(userId)
        if (!deleted) {
            return res.status(404).json({
                error: { message: 'User not found' },
                code: 'USER_NOT_FOUND'
            })
        }

        res.json({
            message: 'User deleted successfully',
            data: { id: deleted.id, email: deleted.email }
        })
    } catch (error) {
        next(error)
    }
})

// Get quiz attempts requiring reward processing
router.get('/pending-rewards', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        try {
            const rows = await sql.query(`SELECT qa.*, u.first_name AS student_first_name, u.last_name AS student_last_name, u.email AS student_email, u.stellar_address, q.title AS quiz_title, q.reward_amount FROM quiz_attempts qa LEFT JOIN users u ON u.id = qa.student_id LEFT JOIN quizzes q ON q.id = qa.quiz_id WHERE qa.passed = true AND qa.reward_paid = false ORDER BY qa.created_at DESC`, [])
            res.json({ attempts: rows.rows || [] })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to fetch pending rewards', code: 'FETCH_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Process quiz reward
router.post('/process-reward/:attemptId', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { attemptId } = req.params

        try {
            const attemptRes = await sql.query(`SELECT qa.*, u.stellar_address FROM quiz_attempts qa LEFT JOIN users u ON u.id = qa.student_id WHERE qa.id = $1`, [attemptId])
            const attempt = attemptRes.rows && attemptRes.rows[0]

            if (!attempt) return res.status(404).json({ error: 'Quiz attempt not found', code: 'ATTEMPT_NOT_FOUND' })
            if (!attempt.passed) return res.status(400).json({ error: 'Quiz was not passed', code: 'QUIZ_NOT_PASSED' })
            if (attempt.reward_paid) return res.status(400).json({ error: 'Reward already paid', code: 'REWARD_ALREADY_PAID' })
            if (!attempt.stellar_address) return res.status(400).json({ error: 'Student has no connected wallet', code: 'NO_WALLET_CONNECTED' })

            const mockTransactionId = `demo_tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            const updated = await sql.query(`UPDATE quiz_attempts SET reward_paid = true, stellar_transaction_id = $1 WHERE id = $2 RETURNING *`, [mockTransactionId, attemptId])
            res.json({ message: 'Reward processed successfully', attempt: updated.rows[0], transactionId: mockTransactionId })
        } catch (err) {
            return res.status(400).json({ error: 'Failed to update reward status', code: 'UPDATE_FAILED', details: err.message })
        }

    } catch (error) {
        next(error)
    }
})

// Get system health
router.get('/health', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        // Test database connection
        try {
            await sql`SELECT 1`
            const health = { database: { status: 'healthy' }, timestamp: new Date().toISOString() }
            res.json({ health })
        } catch (err) {
            const health = { database: { status: 'error', error: err.message }, timestamp: new Date().toISOString() }
            res.json({ health })
        }

    } catch (error) {
        next(error)
    }
})

// ============================================
// SCHOLARSHIP ADMINISTRATION ENDPOINTS (MVP)
// ============================================

// Get all scholarship applications
router.get('/applications', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { status, pool_id, limit = 50, page = 1 } = req.query
        const offset = (page - 1) * limit

        let query = sql`
            SELECT 
                sa.*,
                sp.name as pool_name,
                sp.category as pool_category,
                sp.current_balance as pool_balance,
                u.first_name || ' ' || u.last_name as student_name,
                u.email as student_email,
                u.institution,
                u.major,
                u.graduation_year,
                CASE 
                    WHEN sa.reviewed_by IS NOT NULL 
                    THEN reviewer.first_name || ' ' || reviewer.last_name
                    ELSE NULL
                END as reviewed_by_name
            FROM scholarship_applications sa
            JOIN scholarship_pools sp ON sa.pool_id = sp.id
            JOIN users u ON sa.student_id = u.id
            LEFT JOIN users reviewer ON sa.reviewed_by = reviewer.id
            WHERE 1=1
        `

        if (status) {
            query = sql`${query} AND sa.status = ${status}`
        }

        if (pool_id) {
            query = sql`${query} AND sa.pool_id = ${pool_id}`
        }

        query = sql`
            ${query} 
            ORDER BY sa.created_at DESC 
            LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
        `

        const applications = await query

        // Get total count
        let countQuery = sql`SELECT COUNT(*) as total FROM scholarship_applications sa WHERE 1=1`
        if (status) {
            countQuery = sql`${countQuery} AND sa.status = ${status}`
        }
        if (pool_id) {
            countQuery = sql`${countQuery} AND sa.pool_id = ${pool_id}`
        }
        const countResult = await countQuery
        const total = parseInt(countResult[0]?.total || 0)

        res.json({
            applications: applications || [],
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

// Get single application details
router.get('/applications/:applicationId', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { applicationId } = req.params

        const applications = await sql`
            SELECT 
                sa.*,
                sp.name as pool_name,
                sp.description as pool_description,
                sp.category as pool_category,
                sp.current_balance as pool_balance,
                sp.target_amount as pool_target,
                u.id as student_id,
                u.first_name || ' ' || u.last_name as student_name,
                u.email as student_email,
                u.institution,
                u.major,
                u.graduation_year,
                u.stellar_address,
                CASE 
                    WHEN sa.reviewed_by IS NOT NULL 
                    THEN reviewer.first_name || ' ' || reviewer.last_name
                    ELSE NULL
                END as reviewed_by_name
            FROM scholarship_applications sa
            JOIN scholarship_pools sp ON sa.pool_id = sp.id
            JOIN users u ON sa.student_id = u.id
            LEFT JOIN users reviewer ON sa.reviewed_by = reviewer.id
            WHERE sa.id = ${applicationId}
        `

        if (applications.length === 0) {
            return res.status(404).json({
                error: 'Application not found',
                code: 'APPLICATION_NOT_FOUND'
            })
        }

        res.json(applications[0])

    } catch (error) {
        next(error)
    }
})

// Approve scholarship application
router.post('/applications/:applicationId/approve', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { applicationId } = req.params
        const { amount, notes, stellar_transaction_id } = req.body

        // Get application details
        const applications = await sql`
            SELECT 
                sa.*, 
                sp.current_balance, 
                sp.id as pool_id,
                sp.name as pool_name,
                u.stellar_address,
                u.first_name || ' ' || u.last_name as student_name,
                u.email as student_email
            FROM scholarship_applications sa
            JOIN scholarship_pools sp ON sa.pool_id = sp.id
            JOIN users u ON sa.student_id = u.id
            WHERE sa.id = ${applicationId} AND sa.status = 'pending'
        `

        if (applications.length === 0) {
            return res.status(404).json({
                error: 'Pending application not found',
                code: 'APPLICATION_NOT_FOUND'
            })
        }

        const application = applications[0]
        const approvedAmount = amount || application.amount_requested

        // Validate amount
        if (parseFloat(approvedAmount) <= 0) {
            return res.status(400).json({
                error: 'Approved amount must be greater than 0',
                code: 'INVALID_AMOUNT'
            })
        }

        // Check pool balance
        if (parseFloat(application.current_balance) < parseFloat(approvedAmount)) {
            return res.status(400).json({
                error: 'Insufficient pool balance',
                code: 'INSUFFICIENT_BALANCE',
                pool_balance: application.current_balance,
                requested_amount: approvedAmount
            })
        }

        // Update application status
        const updated = await sql`
            UPDATE scholarship_applications
            SET 
                status = 'approved',
                admin_notes = ${notes || null},
                reviewed_by = ${req.user.id},
                reviewed_at = NOW(),
                updated_at = NOW()
            WHERE id = ${applicationId}
            RETURNING *
        `

        // Create distribution record
        const distribution = await sql`
            INSERT INTO scholarship_distributions 
            (pool_id, recipient_id, amount, reason, stellar_transaction_id, distributed_by)
            VALUES (
                ${application.pool_id}, 
                ${application.student_id}, 
                ${approvedAmount}, 
                ${notes || 'Scholarship application approved'}, 
                ${stellar_transaction_id || null},
                ${req.user.id}
            )
            RETURNING *
        `

        // Update pool balance
        await sql`
            UPDATE scholarship_pools
            SET 
                current_balance = current_balance - ${approvedAmount},
                updated_at = NOW()
            WHERE id = ${application.pool_id}
        `

        res.json({
            message: 'Application approved successfully',
            application: updated[0],
            distribution: distribution[0],
            amount_distributed: approvedAmount,
            stellar_transaction_id
        })

    } catch (error) {
        next(error)
    }
})

// Reject scholarship application
router.post('/applications/:applicationId/reject', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { applicationId } = req.params
        const { reason } = req.body

        if (!reason || reason.trim().length < 10) {
            return res.status(400).json({
                error: 'Rejection reason must be at least 10 characters',
                code: 'INVALID_REASON'
            })
        }

        const result = await sql`
            UPDATE scholarship_applications
            SET 
                status = 'rejected',
                admin_notes = ${reason},
                reviewed_by = ${req.user.id},
                reviewed_at = NOW(),
                updated_at = NOW()
            WHERE id = ${applicationId} AND status = 'pending'
            RETURNING *
        `

        if (result.length === 0) {
            return res.status(404).json({
                error: 'Pending application not found',
                code: 'APPLICATION_NOT_FOUND'
            })
        }

        res.json({
            message: 'Application rejected successfully',
            application: result[0]
        })

    } catch (error) {
        next(error)
    }
})

// Get all distributions
router.get('/distributions', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { pool_id, limit = 50, page = 1 } = req.query
        const offset = (page - 1) * limit

        let query = sql`
            SELECT 
                sd.*,
                sp.name as pool_name,
                sp.category as pool_category,
                u.first_name || ' ' || u.last_name as recipient_name,
                u.email as recipient_email,
                u.institution,
                admin.first_name || ' ' || admin.last_name as distributed_by_name
            FROM scholarship_distributions sd
            JOIN scholarship_pools sp ON sd.pool_id = sp.id
            JOIN users u ON sd.recipient_id = u.id
            JOIN users admin ON sd.distributed_by = admin.id
            WHERE 1=1
        `

        if (pool_id) {
            query = sql`${query} AND sd.pool_id = ${pool_id}`
        }

        query = sql`
            ${query} 
            ORDER BY sd.created_at DESC 
            LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
        `

        const distributions = await query

        // Get total count
        let countQuery = sql`SELECT COUNT(*) as total FROM scholarship_distributions WHERE 1=1`
        if (pool_id) {
            countQuery = sql`${countQuery} AND pool_id = ${pool_id}`
        }
        const countResult = await countQuery
        const total = parseInt(countResult[0]?.total || 0)

        res.json({
            distributions: distributions || [],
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

// Get updated admin statistics with scholarship data
router.get('/scholarship-stats', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const stats = await sql`
            SELECT 
                (SELECT COUNT(*) FROM scholarship_pools WHERE status = 'active') as active_pools,
                (SELECT COUNT(*) FROM scholarship_pools) as total_pools,
                (SELECT COALESCE(SUM(current_balance), 0) FROM scholarship_pools) as total_pool_balance,
                (SELECT COALESCE(SUM(amount), 0) FROM pool_contributions) as total_contributions,
                (SELECT COUNT(DISTINCT contributor_id) FROM pool_contributions) as total_contributors,
                (SELECT COALESCE(SUM(amount), 0) FROM scholarship_distributions) as total_distributed,
                (SELECT COUNT(DISTINCT recipient_id) FROM scholarship_distributions) as total_recipients,
                (SELECT COUNT(*) FROM scholarship_applications WHERE status = 'pending') as pending_applications,
                (SELECT COUNT(*) FROM scholarship_applications WHERE status = 'approved') as approved_applications,
                (SELECT COUNT(*) FROM scholarship_applications WHERE status = 'rejected') as rejected_applications,
                (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students
        `

        res.json(stats[0])

    } catch (error) {
        next(error)
    }
})

export default router