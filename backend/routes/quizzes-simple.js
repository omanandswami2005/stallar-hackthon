import express from 'express'
import { authenticateToken } from '../middleware/auth.js'
import contractService from '../services/contractService.js'

const router = express.Router()

// GET /api/quizzes - Get all available quizzes (mock data)
router.get('/', authenticateToken, async (req, res, next) => {
    try {
        const mockQuizzes = [
            {
                id: 1,
                title: "Blockchain Fundamentals",
                description: "Test your knowledge of basic blockchain concepts",
                category: "Blockchain",
                reward_amount: 10,
                passing_score: 70,
                created_at: new Date(),
                attempted: false,
                passed: false,
                score: null
            },
            {
                id: 2,
                title: "Stellar Network Basics",
                description: "Learn about the Stellar blockchain ecosystem",
                category: "Stellar",
                reward_amount: 15,
                passing_score: 75,
                created_at: new Date(),
                attempted: false,
                passed: false,
                score: null
            },
            {
                id: 3,
                title: "Web3 & DeFi Essentials",
                description: "Understanding decentralized finance and Web3",
                category: "DeFi",
                reward_amount: 20,
                passing_score: 80,
                created_at: new Date(),
                attempted: false,
                passed: false,
                score: null
            }
        ]

        res.json({ quizzes: mockQuizzes })

    } catch (error) {
        next(error)
    }
})

// GET /api/quizzes/:id - Get specific quiz with questions
router.get('/:id', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params
        const quizId = parseInt(id)

        const quizzes = {
            1: {
                id: 1,
                title: "Blockchain Fundamentals",
                description: "Test your knowledge of basic blockchain concepts",
                category: "Blockchain",
                reward_amount: 10,
                passing_score: 70,
                questions: [
                    {
                        id: 1,
                        question: "What is a blockchain?",
                        options: [
                            "A type of cryptocurrency",
                            "A distributed ledger technology",
                            "A mining software",
                            "A digital wallet"
                        ],
                        correctAnswer: 1,
                        points: 25
                    },
                    {
                        id: 2,
                        question: "What does 'decentralized' mean in blockchain?",
                        options: [
                            "Controlled by one company",
                            "No single point of control",
                            "Only governments can access it",
                            "It uses cloud storage"
                        ],
                        correctAnswer: 1,
                        points: 25
                    },
                    {
                        id: 3,
                        question: "What is a smart contract?",
                        options: [
                            "A legal document",
                            "A self-executing code on blockchain",
                            "A cryptocurrency exchange",
                            "A mining algorithm"
                        ],
                        correctAnswer: 1,
                        points: 25
                    },
                    {
                        id: 4,
                        question: "What is the purpose of mining in blockchain?",
                        options: [
                            "To create new cryptocurrencies only",
                            "To validate transactions and secure the network",
                            "To store data",
                            "To send emails"
                        ],
                        correctAnswer: 1,
                        points: 25
                    }
                ]
            },
            2: {
                id: 2,
                title: "Stellar Network Basics",
                description: "Learn about the Stellar blockchain ecosystem",
                category: "Stellar",
                reward_amount: 15,
                passing_score: 75,
                questions: [
                    {
                        id: 1,
                        question: "What is Stellar's native cryptocurrency?",
                        options: ["Bitcoin", "Ethereum", "Lumens (XLM)", "USDC"],
                        correctAnswer: 2,
                        points: 20
                    },
                    {
                        id: 2,
                        question: "What is the primary use case of Stellar?",
                        options: [
                            "Gaming",
                            "Cross-border payments and asset transfers",
                            "Social media",
                            "Video streaming"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 3,
                        question: "What is Soroban?",
                        options: [
                            "Stellar's wallet",
                            "Stellar's smart contract platform",
                            "A cryptocurrency exchange",
                            "A mining pool"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 4,
                        question: "What consensus mechanism does Stellar use?",
                        options: [
                            "Proof of Work",
                            "Proof of Stake",
                            "Stellar Consensus Protocol (SCP)",
                            "Delegated Proof of Stake"
                        ],
                        correctAnswer: 2,
                        points: 20
                    },
                    {
                        id: 5,
                        question: "What is the average transaction time on Stellar?",
                        options: ["10 minutes", "3-5 seconds", "1 hour", "30 seconds"],
                        correctAnswer: 1,
                        points: 20
                    }
                ]
            },
            3: {
                id: 3,
                title: "Web3 & DeFi Essentials",
                description: "Understanding decentralized finance and Web3",
                category: "DeFi",
                reward_amount: 20,
                passing_score: 80,
                questions: [
                    {
                        id: 1,
                        question: "What does DeFi stand for?",
                        options: [
                            "Digital Finance",
                            "Decentralized Finance",
                            "Distributed Finance",
                            "Defined Finance"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 2,
                        question: "What is a liquidity pool?",
                        options: [
                            "A swimming pool for crypto miners",
                            "A pool of funds locked in a smart contract for trading",
                            "A storage system",
                            "A type of wallet"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 3,
                        question: "What is yield farming?",
                        options: [
                            "Growing crops on blockchain",
                            "Earning rewards by providing liquidity",
                            "Mining cryptocurrency",
                            "Trading NFTs"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 4,
                        question: "What is a decentralized exchange (DEX)?",
                        options: [
                            "An exchange controlled by a company",
                            "An exchange run by smart contracts without intermediaries",
                            "A physical location to trade crypto",
                            "A centralized trading platform"
                        ],
                        correctAnswer: 1,
                        points: 20
                    },
                    {
                        id: 5,
                        question: "What is gas fee in blockchain?",
                        options: [
                            "Fee for filling up your car",
                            "Transaction fee paid to validators",
                            "Monthly subscription cost",
                            "Cost of hardware"
                        ],
                        correctAnswer: 1,
                        points: 20
                    }
                ]
            }
        }

        const quiz = quizzes[quizId]

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' })
        }

        res.json({ quiz })

    } catch (error) {
        next(error)
    }
})

// GET /api/quizzes/user/attempts - Get user's quiz attempts (mock data)
router.get('/user/attempts', authenticateToken, async (req, res, next) => {
    try {
        const mockAttempts = []
        res.json({ attempts: mockAttempts })
    } catch (error) {
        next(error)
    }
})

// POST /api/quizzes/:id/attempt - Submit quiz attempt and distribute reward
router.post('/:id/attempt', authenticateToken, async (req, res, next) => {
    try {
        const { id } = req.params
        const { answers, timeSpent, stellarPublicKey, score, passed } = req.body

        console.log('📝 Quiz attempt submitted:', {
            quizId: id,
            userId: req.user.userId,
            score,
            passed,
            walletAddress: stellarPublicKey
        })

        // Validate required fields
        if (!stellarPublicKey) {
            return res.status(400).json({
                error: 'Wallet address required',
                message: 'Please connect your Stellar wallet to receive rewards'
            })
        }

        if (!passed) {
            return res.json({
                success: true,
                message: 'Quiz completed but not passed - no reward distributed',
                score,
                passed: false
            })
        }

        // Quiz passed - distribute REAL blockchain reward
        console.log('✅ Quiz passed! Distributing reward via smart contract...')

        try {
            // Call reward smart contract to distribute tokens
            console.log('💰 Distributing quiz reward:', {
                recipient: stellarPublicKey,
                quizId: id,
                score
            })

            const result = await contractService.distributeQuizReward(
                stellarPublicKey,
                id.toString(),
                score
            )

            if (result.success) {
                console.log('🎉 Reward distributed successfully!')
                console.log('🔗 Transaction hash:', result.data.transactionHash)

                return res.json({
                    success: true,
                    message: 'Quiz passed and reward distributed!',
                    score,
                    passed: true,
                    rewardTransactionHash: result.data.transactionHash,
                    stellarExplorerUrl: `https://stellar.expert/explorer/testnet/tx/${result.data.transactionHash}`
                })
            } else {
                throw new Error(result.error || 'Reward distribution failed')
            }

        } catch (rewardError) {
            console.error('❌ Reward distribution error:', rewardError)
            
            // Quiz was passed but reward failed - still return success with error note
            return res.status(500).json({
                error: 'Reward distribution failed',
                message: rewardError.message || 'Failed to distribute blockchain reward',
                score,
                passed: true,
                rewardFailed: true
            })
        }

    } catch (error) {
        console.error('Quiz attempt error:', error)
        next(error)
    }
})

export default router