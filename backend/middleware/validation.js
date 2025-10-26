import Joi from 'joi'

// Validation middleware factory
export const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false })

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }))

            return res.status(400).json({
                error: 'Validation failed',
                code: 'VALIDATION_ERROR',
                details: errors
            })
        }

        next()
    }
}

// Common validation schemas
export const schemas = {
    // User registration
    register: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        firstName: Joi.string().min(1).max(50).required(),
        lastName: Joi.string().min(1).max(50).required(),
        institution: Joi.string().min(1).max(100).required(),
        role: Joi.string().valid('student', 'contributor', 'admin').default('student')
    }),

    // User login
    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    }),

    // Update profile
    updateProfile: Joi.object({
        firstName: Joi.string().min(1).max(50),
        lastName: Joi.string().min(1).max(50),
        institution: Joi.string().min(1).max(100),
        stellarAddress: Joi.string().pattern(/^G[A-Z2-7]{55}$/)
    }),

    // Quiz creation
    createQuiz: Joi.object({
        title: Joi.string().min(1).max(255).required(),
        description: Joi.string().max(1000),
        questions: Joi.array().items(
            Joi.object({
                question: Joi.string().required(),
                options: Joi.array().items(Joi.string()).min(2).max(6).required(),
                correctAnswer: Joi.number().integer().min(0).required(),
                explanation: Joi.string().optional()
            })
        ).min(1).required(),
        category: Joi.string().valid('blockchain', 'coding', 'aptitude', 'general').required(),
        rewardAmount: Joi.number().positive().default(0.5),
        passingScore: Joi.number().integer().min(0).max(100).default(70)
    }),

    // Quiz attempt
    submitQuiz: Joi.object({
        answers: Joi.array().items(Joi.number().integer().min(0)).required()
    }),

    // Pool creation
    createPool: Joi.object({
        name: Joi.string().min(1).max(255).required(),
        description: Joi.string().max(1000),
        targetAmount: Joi.number().positive().required(),
        distributionCriteria: Joi.object().optional()
    }),

    // Pool contribution
    contributeToPool: Joi.object({
        amount: Joi.number().positive().required(),
        stellarTransactionId: Joi.string().required()
    }),

    // Stellar payment
    stellarPayment: Joi.object({
        toAddress: Joi.string().pattern(/^G[A-Z2-7]{55}$/).required(),
        amount: Joi.number().positive().required(),
        memo: Joi.string().max(28).optional()
    })
}

// Validate Stellar address
export const validateStellarAddress = (address) => {
    const stellarRegex = /^G[A-Z2-7]{55}$/
    return stellarRegex.test(address)
}

// Validate institutional email
export const validateInstitutionalEmail = (email) => {
    const institutionalDomains = [
        '.edu',
        '.ac.',
        'university',
        'college',
        'school'
    ]

    return institutionalDomains.some(domain =>
        email.toLowerCase().includes(domain)
    )
}