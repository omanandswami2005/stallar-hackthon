import express from 'express'
import { authenticateToken, requireRole } from '../middleware/auth.js'
import sql, { getAllUsers, getUserById, updateUser, verifyUser } from '../config/database.js'

const router = express.Router()

// GET /api/users - Admin only
router.get('/', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { page = 1, limit = 10, role, verified } = req.query

        // Get all users (simplified for now - can add filtering later)
        const users = await getAllUsers()

        // Apply filters if needed
        let filteredUsers = users
        if (role) {
            filteredUsers = filteredUsers.filter(user => user.role === role)
        }
        if (verified !== undefined) {
            filteredUsers = filteredUsers.filter(user => user.verified === (verified === 'true'))
        }

        // Apply pagination
        const offset = (page - 1) * limit
        const paginatedUsers = filteredUsers.slice(offset, offset + limit)

        res.json({
            users: paginatedUsers,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filteredUsers.length,
                pages: Math.ceil(filteredUsers.length / limit)
            }
        })

    } catch (error) {
        next(error)
    }
})

// GET /api/users/:id - Admin or own profile
router.get('/:id', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params

        // Check if user can access this profile
        if (req.user.role !== 'admin' && req.user.id !== id) {
            return res.status(403).json({ error: 'Access denied' })
        }

        const user = await getUserById(id)

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            })
        }

        res.json({
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                institution: user.institution,
                role: user.role,
                verified: user.verified,
                stellarAddress: user.stellar_address,
                createdAt: user.created_at,
                updatedAt: user.updated_at
            }
        })

    } catch (error) {
        next(error)
    }
})

// PUT /api/users/:id/verify - Admin only
router.put('/:id/verify', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { id } = req.params
        const { verified } = req.body

        if (typeof verified !== 'boolean') {
            return res.status(400).json({ error: 'Verified status must be boolean' })
        }

        // Use verifyUser helper which updates and returns the user
        const updated = await verifyUser(id, verified)
        if (!updated) {
            return res.status(500).json({ error: 'Verification update failed' })
        }

        res.json({
            message: `User ${verified ? 'verified' : 'unverified'} successfully`,
            user: {
                id: updated.id,
                email: updated.email,
                firstName: updated.first_name,
                lastName: updated.last_name,
                verified: updated.verified
            }
        })

    } catch (error) {
        next(error)
    }
})

// GET /api/users/:id/stats - User stats
router.get('/:id/stats', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params

        // Check if user can access these stats
        if (req.user.role !== 'admin' && req.user.id !== id) {
            return res.status(403).json({ error: 'Access denied' })
        }

        // Get quiz attempts stats
        let quizStats = []
        try {
            quizStats = await sql`SELECT score, passed, reward_paid, created_at FROM quiz_attempts WHERE student_id = ${id}`
        } catch (err) {
            return res.status(500).json({ error: 'Failed to fetch quiz stats', message: err.message })
        }

        // Get scholarship distributions
        let scholarships = []
        try {
            scholarships = await sql`SELECT amount, created_at FROM scholarship_distributions WHERE recipient_id = ${id}`
        } catch (err) {
            return res.status(500).json({ error: 'Failed to fetch scholarship stats', message: err.message })
        }

        // Get pool contributions (if contributor)
        let contributions = []
        try {
            contributions = await sql`SELECT amount, created_at FROM pool_contributions WHERE contributor_id = ${id}`
        } catch (err) {
            return res.status(500).json({ error: 'Failed to fetch contribution stats', message: err.message })
        }

        // Calculate stats
        const totalQuizzes = quizStats.length
        const passedQuizzes = quizStats.filter(q => q.passed).length
        const averageScore = totalQuizzes > 0
            ? quizStats.reduce((sum, q) => sum + q.score, 0) / totalQuizzes
            : 0
        const totalRewards = quizStats
            .filter(q => q.reward_paid)
            .length * parseFloat(process.env.QUIZ_REWARD_AMOUNT || 0.5)

        const totalScholarships = scholarships
            .reduce((sum, s) => sum + parseFloat(s.amount), 0)

        const totalContributions = contributions
            .reduce((sum, c) => sum + parseFloat(c.amount), 0)

        res.json({
            stats: {
                quizzes: {
                    total: totalQuizzes,
                    passed: passedQuizzes,
                    averageScore: Math.round(averageScore * 100) / 100,
                    totalRewards
                },
                scholarships: {
                    count: scholarships.length,
                    totalAmount: totalScholarships
                },
                contributions: {
                    count: contributions.length,
                    totalAmount: totalContributions
                }
            }
        })

    } catch (error) {
        next(error)
    }
})

export default router