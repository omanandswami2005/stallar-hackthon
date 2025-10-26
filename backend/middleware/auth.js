import jwt from 'jsonwebtoken'
import { getUserById } from '../config/database.js'

export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization']
        const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                error: 'Access token required'
            })
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Get user from database
        const user = await getUserById(decoded.userId)

        if (!user) {
            return res.status(401).json({
                error: 'Invalid token or user not found'
            })
        }

        req.user = user
        next()
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: 'Invalid token'
            })
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'Token expired'
            })
        }

        console.error('Auth middleware error:', error)
        res.status(500).json({
            error: 'Authentication error'
        })
    }
}

export const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required'
            })
        }

        const userRole = req.user.role
        const allowedRoles = Array.isArray(roles) ? roles : [roles]

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({
                error: 'Insufficient permissions'
            })
        }

        next()
    }
}

export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization']
        const token = authHeader && authHeader.split(' ')[1]

        if (!token) {
            req.user = null
            return next()
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        // Use database helper to fetch user
        const user = await getUserById(decoded.userId)
        req.user = user || null
        next()
    } catch (error) {
        req.user = null
        next()
    }
}