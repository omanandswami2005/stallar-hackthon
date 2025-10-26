import express from 'express'
import sql from '../config/database.js'
import Joi from 'joi'
import { authenticateToken, requireRole } from '../middleware/auth.js'
import contractService from '../services/contractService.js'

const router = express.Router()

// Validation schemas
const quizAttemptSchema = Joi.object({
    answers: Joi.array().items(Joi.number().integer().min(0)).required(),
    timeSpent: Joi.number().integer().min(0).optional(),
    stellarPublicKey: Joi.string().length(56).optional() // Stellar public keys are 56 characters
})

// GET /api/quizzes - Get all available quizzes
router.get('/', authenticateToken, async (req, res, next) => {
    try {
        const { category, limit = 10 } = req.query

        let quizzes
        if (category) {
            quizzes = await sql`
                SELECT id, title, description, category, reward_amount, passing_score, created_at 
                FROM quizzes 
                WHERE category = ${category}
                ORDER BY created_at DESC
                LIMIT ${parseInt(limit)}
            `
        } else {
            quizzes = await sql`
                SELECT id, title, description, category, reward_amount, passing_score, created_at 
                FROM quizzes 
                ORDER BY created_at DESC
                LIMIT ${parseInt(limit)}
            `
        }

        // Get user's attempts for these quizzes
        if (quizzes.length > 0) {
            const quizIds = quizzes.map(q => q.id)
            const attempts = await sql`
                SELECT quiz_id, passed, score 
                FROM quiz_attempts 
                WHERE student_id = ${req.user.id} AND quiz_id = ANY(${quizIds})
            `

            // Add attempt info to quizzes
            const quizzesWithAttempts = quizzes.map(quiz => {
                const attempt = attempts?.find(a => a.quiz_id === quiz.id)
                return {
                    ...quiz,
                    attempted: !!attempt,
                    passed: attempt?.passed || false,
                    score: attempt?.score || null
                }
            })

            res.json({ quizzes: quizzesWithAttempts })
        } else {
            res.json({ quizzes: [] })
        }

    } catch (error) {
        next(error)
    }
})// GET /api/quizzes/:id - Get specific quiz with questions
router.get('/:id', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params

        // Check if user already passed this quiz
        const existingRows = await sql`SELECT passed, score, created_at FROM quiz_attempts WHERE quiz_id = ${id} AND student_id = ${req.user.id} ORDER BY created_at DESC LIMIT 1`
        const existingAttempt = existingRows && existingRows[0]

        if (existingAttempt?.passed) {
            return res.status(400).json({
                error: 'Quiz already completed',
                message: 'You have already passed this quiz',
                attempt: existingAttempt
            })
        }

        const quizRows = await sql`SELECT * FROM quizzes WHERE id = ${id}`
        const quiz = quizRows && quizRows[0]

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' })
        }

        res.json({ quiz })

    } catch (error) {
        next(error)
    }
})

// POST /api/quizzes/:id/attempt - Submit quiz attempt
router.post('/:id/attempt', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params

        // Validate request body
        const { error: validationError, value } = quizAttemptSchema.validate(req.body)
        if (validationError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: validationError.details[0].message
            })
        }

        const { answers, timeSpent, stellarPublicKey } = value

        // Check if user already passed this quiz
        const existingRows = await sql`SELECT id, passed FROM quiz_attempts WHERE quiz_id = ${id} AND student_id = ${req.user.id} ORDER BY created_at DESC LIMIT 1`
        const existingAttempt = existingRows && existingRows[0]

        if (existingAttempt?.passed) {
            return res.status(400).json({
                error: 'Quiz already completed',
                message: 'You have already passed this quiz'
            })
        }

        // Get quiz data
        const quizRows = await sql`SELECT * FROM quizzes WHERE id = ${id}`
        const quiz = quizRows && quizRows[0]

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' })
        }

        // Calculate score
        const questions = quiz.questions
        if (answers.length !== questions.length) {
            return res.status(400).json({
                error: 'Invalid answers',
                message: `Expected ${questions.length} answers, got ${answers.length}`
            })
        }

        let correctAnswers = 0
        for (let i = 0; i < questions.length; i++) {
            if (answers[i] === questions[i].correctAnswer) {
                correctAnswers++
            }
        }

        const score = Math.round((correctAnswers / questions.length) * 100)
        const passed = score >= quiz.passing_score

        // Distribute blockchain reward if passed and Stellar key provided
        let rewardTransactionHash = null
        let rewardAmount = 0

        if (passed && stellarPublicKey) {
            try {
                const rewardResult = await contractService.distributeQuizReward({
                    student: stellarPublicKey,
                    quizId: id,
                    score: score
                })

                rewardTransactionHash = rewardResult.transactionHash
                rewardAmount = quiz.reward_amount || 0.5 // Default 0.5 USDC

                console.log('Reward distributed on blockchain:', {
                    student: stellarPublicKey,
                    quizId: id,
                    score,
                    transactionHash: rewardTransactionHash
                })

            } catch (contractError) {
                console.error('Blockchain reward distribution failed:', contractError)
                // Continue saving the attempt even if blockchain reward fails
                // The user still passed, we can retry reward distribution later
            }
        }

        // Save attempt: insert new or update existing
        let savedAttempt
        try {
            if (existingAttempt && existingAttempt.id) {
                const updatedRows = await sql`
                    UPDATE quiz_attempts
                    SET answers = ${answers}, score = ${score}, passed = ${passed}, reward_paid = ${passed && !!rewardTransactionHash}, stellar_transaction_id = ${rewardTransactionHash}, created_at = NOW()
                    WHERE id = ${existingAttempt.id}
                    RETURNING *
                `
                savedAttempt = updatedRows && updatedRows[0]
            } else {
                const inserted = await sql`
                    INSERT INTO quiz_attempts (quiz_id, student_id, answers, score, passed, reward_paid, stellar_transaction_id)
                    VALUES (${id}, ${req.user.id}, ${answers}, ${score}, ${passed}, ${passed && !!rewardTransactionHash}, ${rewardTransactionHash})
                    RETURNING *
                `
                savedAttempt = inserted && inserted[0]
            }
        } catch (err) {
            return res.status(500).json({ error: 'Failed to save attempt', message: err.message })
        }

        res.json({
            attempt: {
                id: savedAttempt.id,
                score: savedAttempt.score,
                passed: savedAttempt.passed,
                correctAnswers,
                totalQuestions: questions.length,
                passingScore: quiz.passing_score,
                rewardEarned: passed ? rewardAmount : 0,
                rewardTransactionHash: rewardTransactionHash,
                timeSpent: timeSpent || null
            },
            message: passed
                ? `Congratulations! You passed with ${score}%${rewardTransactionHash ? ' and earned your reward!' : ''}`
                : `You scored ${score}%. You need ${quiz.passing_score}% to pass.`
        })

    } catch (error) {
        next(error)
    }
})

// GET /api/quizzes/categories - Get available categories
router.get('/meta/categories', authenticateToken, async (req, res, next) => {
    try {
        const rows = await sql`SELECT DISTINCT category FROM quizzes`
        const categories = (rows || []).map(r => r.category).filter(Boolean)
        res.json({ categories })

    } catch (error) {
        next(error)
    }
})

// GET /api/quizzes/user/attempts - Get user's quiz attempts
router.get('/user/attempts', authenticateToken, async (req, res, next) => {
    try {
        const { limit = 10, passed } = req.query

        let attempts
        if (passed !== undefined) {
            attempts = await sql`
                SELECT qa.id, qa.score, qa.passed, qa.reward_paid, qa.stellar_transaction_id, qa.created_at,
                       q.id AS quiz_id, q.title, q.category, q.reward_amount
                FROM quiz_attempts qa
                JOIN quizzes q ON q.id = qa.quiz_id
                WHERE qa.student_id = ${req.user.id} AND qa.passed = ${passed === 'true'}
                ORDER BY qa.created_at DESC
                LIMIT ${parseInt(limit)}
            `
        } else {
            attempts = await sql`
                SELECT qa.id, qa.score, qa.passed, qa.reward_paid, qa.stellar_transaction_id, qa.created_at,
                       q.id AS quiz_id, q.title, q.category, q.reward_amount
                FROM quiz_attempts qa
                JOIN quizzes q ON q.id = qa.quiz_id
                WHERE qa.student_id = ${req.user.id}
                ORDER BY qa.created_at DESC
                LIMIT ${parseInt(limit)}
            `
        }

        res.json({ attempts: attempts || [] })

    } catch (error) {
        next(error)
    }
})

// Admin routes

// POST /api/quizzes - Create new quiz (Admin only)
router.post('/', authenticateToken, requireRole('admin'), async (req, res, next) => {
    try {
        const { title, description, questions, category, rewardAmount, passingScore } = req.body

        // Basic validation
        if (!title || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ error: 'Title and questions are required' })
        }

        try {
            const inserted = await sql`
                INSERT INTO quizzes (title, description, questions, category, reward_amount, passing_score, created_by)
                VALUES (${title}, ${description}, ${questions}, ${category || 'general'}, ${rewardAmount || 0.5}, ${passingScore || 70}, ${req.user.id})
                RETURNING *
            `
            const createdQuiz = inserted && inserted[0]
            res.status(201).json({ message: 'Quiz created successfully', quiz: createdQuiz })
        } catch (err) {
            return res.status(500).json({ error: 'Failed to create quiz', message: err.message })
        }

    } catch (error) {
        next(error)
    }
})

export default router