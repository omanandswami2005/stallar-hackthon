import express from 'express'
import Joi from 'joi'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { authenticateToken } from '../middleware/auth.js'
import { createUser, getUserByEmail, updateUser } from '../config/database.js'

const router = express.Router()

// Validation schemas
const registerSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    first_name: Joi.string().min(1).max(100).required(),
    last_name: Joi.string().min(1).max(100).required(),
    institution: Joi.string().min(1).max(255).optional().allow('').default(''),
    major: Joi.string().min(1).max(255).optional().allow('').default(''),
    graduation_year: Joi.number().integer().min(2020).max(2035).optional().allow(null),
    role: Joi.string().valid('student', 'contributor', 'graduate').default('student'),
    wallet_address: Joi.string().length(56).pattern(/^G[A-Z2-7]{55}$/).optional().allow('').allow(null)
})

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
})

const updateProfileSchema = Joi.object({
    firstName: Joi.string().min(1).max(100),
    lastName: Joi.string().min(1).max(100),
    institution: Joi.string().min(1).max(255),
    stellarAddress: Joi.string().length(56).pattern(/^G[A-Z2-7]{55}$/)
})

// Validate institutional email
const validateInstitutionalEmail = (email) => {
    const institutionalDomains = ['.edu', '.ac.', 'university', 'college', 'school']
    return institutionalDomains.some(domain =>
        email.toLowerCase().includes(domain)
    )
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        console.log('📝 Registration request received:', {
            email: req.body.email,
            role: req.body.role,
            hasPassword: !!req.body.password,
            firstName: req.body.first_name,
            lastName: req.body.last_name
        })

        // Validate request body
        const { error, value } = registerSchema.validate(req.body)
        if (error) {
            console.error('❌ Validation error:', error.details[0].message)
            return res.status(400).json({
                error: { message: error.details[0].message }
            })
        }

        console.log('✅ Validation passed')

        const { email, password, first_name, last_name, institution, major, graduation_year, role, wallet_address } = value

        // Validate institutional email for students (disabled for MVP - any email accepted)
        // if (role === 'student' && !validateInstitutionalEmail(email)) {
        //     return res.status(400).json({
        //         error: { message: 'Please use an institutional email address (.edu, university, college, etc.)' }
        //     })
        // }

        // Check if user already exists
        const existingUser = await getUserByEmail(email)

        if (existingUser) {
            console.log('❌ User already exists:', email)
            return res.status(400).json({
                error: { message: 'User with this email already exists' }
            })
        }

        console.log('✅ Email is available')

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // Create user profile in database
        const userData = {
            email,
            password_hash: hashedPassword,
            first_name,
            last_name,
            institution: institution || null,
            major: major || null,
            graduation_year: graduation_year || null,
            role,
            stellar_address: wallet_address || null,
            verified: false
        }

        console.log('📝 Creating user with data:', {
            email: userData.email,
            role: userData.role,
            first_name: userData.first_name,
            last_name: userData.last_name,
            hasPassword: !!userData.password_hash
        })
        
        const user = await createUser(userData)

        if (!user) {
            console.error('❌ Failed to create user')
            return res.status(500).json({
                error: { message: 'Registration failed: Could not create user' }
            })
        }

        console.log('✅ User created successfully:', user.id)

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        )

        res.status(201).json({
            message: 'Registration successful',
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    institution: user.institution,
                    major: user.major,
                    graduationYear: user.graduation_year,
                    role: user.role,
                    verification_status: user.verified ? 'verified' : 'pending',
                    wallet_address: user.stellar_address,
                    createdAt: user.created_at
                }
            }
        })

    } catch (error) {
        next(error)
    }
})

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        // Validate request body
        const { error, value } = loginSchema.validate(req.body)
        if (error) {
            return res.status(400).json({
                error: { message: error.details[0].message }
            })
        }

        const { email, password } = value

        // Get user from database
        const user = await getUserByEmail(email)

        if (!user) {
            return res.status(401).json({
                error: { message: 'Invalid email or password' }
            })
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash)
        if (!isValidPassword) {
            return res.status(401).json({
                error: { message: 'Invalid email or password' }
            })
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        )

        res.json({
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    institution: user.institution,
                    major: user.major,
                    graduationYear: user.graduation_year,
                    role: user.role,
                    verification_status: user.verified ? 'verified' : 'pending',
                    wallet_address: user.stellar_address,
                    createdAt: user.created_at
                }
            }
        })

    } catch (error) {
        next(error)
    }
})

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res, next) => {
    try {
        // With JWT, logout is handled client-side by removing the token
        // No server-side action needed
        res.json({ message: 'Logout successful' })
    } catch (error) {
        next(error)
    }
})

// GET /api/auth/verify - Verify JWT token validity
router.get('/verify', authenticateToken, async (req, res, next) => {
    try {
        // If middleware passes, token is valid
        res.json({
            success: true,
            valid: true,
            data: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role
            }
        })
    } catch (error) {
        next(error)
    }
})

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res, next) => {
    try {
        res.json({
            success: true,
            data: {
                id: req.user.id,
                email: req.user.email,
                firstName: req.user.first_name,
                lastName: req.user.last_name,
                institution: req.user.institution,
                major: req.user.major,
                graduationYear: req.user.graduation_year,
                role: req.user.role,
                verification_status: req.user.verified ? 'verified' : 'pending',
                wallet_address: req.user.stellar_address,
                createdAt: req.user.created_at,
                updatedAt: req.user.updated_at
            }
        })
    } catch (error) {
        next(error)
    }
})

// PUT /api/auth/profile
router.put('/profile', authenticateToken, async (req, res, next) => {
    try {
        // Validate request body
        const { error, value } = updateProfileSchema.validate(req.body)
        if (error) {
            return res.status(400).json({
                error: 'Validation failed',
                details: error.details[0].message
            })
        }

        const updates = {}
        if (value.firstName) updates.first_name = value.firstName
        if (value.lastName) updates.last_name = value.lastName
        if (value.institution) updates.institution = value.institution
        if (value.stellarAddress) updates.stellar_address = value.stellarAddress

        // Build update object
        const updateFields = {}
        if (value.firstName) updateFields.first_name = value.firstName
        if (value.lastName) updateFields.last_name = value.lastName
        if (value.institution) updateFields.institution = value.institution
        if (value.stellarAddress) updateFields.stellar_address = value.stellarAddress

        // Update user profile
        const user = await updateUser(req.user.id, updateFields)

        if (!user) {
            return res.status(500).json({
                error: { message: 'Profile update failed' }
            })
        }

        res.json({
            message: 'Profile updated successfully',
            data: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                institution: user.institution,
                role: user.role,
                verification_status: user.verified ? 'verified' : 'pending',
                wallet_address: user.stellar_address,
                updatedAt: user.updated_at
            }
        })

    } catch (error) {
        next(error)
    }
})

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body

        if (!refreshToken) {
            return res.status(400).json({ error: 'Refresh token required' })
        }

        // With JWT, we don't need to refresh tokens on the server
        // Generate a new token with extended expiry
        try {
            const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET)

            const newToken = jwt.sign(
                { userId: decoded.userId, email: decoded.email, role: decoded.role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            )

            res.json({
                data: {
                    token: newToken
                }
            })
        } catch (error) {
            return res.status(401).json({
                error: { message: 'Invalid refresh token' }
            })
        }

    } catch (error) {
        next(error)
    }
})

// PUT /api/auth/wallet
router.put('/wallet', authenticateToken, async (req, res, next) => {
    try {
        const { stellarAddress } = req.body

        // Validate Stellar address format if provided
        if (stellarAddress && !/^G[A-Z2-7]{55}$/.test(stellarAddress)) {
            return res.status(400).json({
                error: 'Invalid Stellar address format'
            })
        }

        // Update user's stellar address
        const user = await updateUser(req.user.id, { stellar_address: stellarAddress })

        if (!user) {
            return res.status(500).json({
                error: { message: 'Wallet update failed' }
            })
        }

        res.json({
            message: 'Wallet address updated successfully',
            data: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                institution: user.institution,
                role: user.role,
                verification_status: user.verified ? 'verified' : 'pending',
                wallet_address: user.stellar_address,
                updatedAt: user.updated_at
            }
        })

    } catch (error) {
        next(error)
    }
})

export default router