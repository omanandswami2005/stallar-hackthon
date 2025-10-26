/**
 * Static Quiz Data for MVP
 * No backend fetching required - quizzes are hardcoded
 * But rewards are REAL blockchain transactions!
 */

export const STATIC_QUIZZES = [
    {
        id: 1,
        title: "Blockchain Fundamentals",
        description: "Test your knowledge of basic blockchain concepts",
        category: "Blockchain",
        difficulty: "beginner",
        passingScore: 70,
        rewardAmount: 10, // 10 USDC reward
        timeLimit: 300, // 5 minutes in seconds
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
    {
        id: 2,
        title: "Stellar Network Basics",
        description: "Learn about the Stellar blockchain ecosystem",
        category: "Stellar",
        difficulty: "intermediate",
        passingScore: 75,
        rewardAmount: 15, // 15 USDC reward
        timeLimit: 480, // 8 minutes
        questions: [
            {
                id: 1,
                question: "What is Stellar's native cryptocurrency?",
                options: [
                    "Bitcoin",
                    "Ethereum",
                    "Lumens (XLM)",
                    "USDC"
                ],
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
                options: [
                    "10 minutes",
                    "3-5 seconds",
                    "1 hour",
                    "30 seconds"
                ],
                correctAnswer: 1,
                points: 20
            }
        ]
    },
    {
        id: 3,
        title: "Web3 & DeFi Essentials",
        description: "Understanding decentralized finance and Web3",
        category: "DeFi",
        difficulty: "advanced",
        passingScore: 80,
        rewardAmount: 20, // 20 USDC reward
        timeLimit: 600, // 10 minutes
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
                points: 16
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
                points: 17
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
                points: 17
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
                points: 17
            },
            {
                id: 5,
                question: "What is gas fee in blockchain?",
                options: [
                    "A fee for fuel",
                    "A transaction processing fee",
                    "A subscription cost",
                    "A mining reward"
                ],
                correctAnswer: 1,
                points: 17
            },
            {
                id: 6,
                question: "What is a non-custodial wallet?",
                options: [
                    "A wallet controlled by an exchange",
                    "A wallet where you control your private keys",
                    "A hardware wallet only",
                    "A wallet without security"
                ],
                correctAnswer: 1,
                points: 16
            }
        ]
    },
    {
        id: 4,
        title: "Smart Contract Security",
        description: "Learn about securing smart contracts and avoiding vulnerabilities",
        category: "Security",
        difficulty: "advanced",
        passingScore: 85,
        rewardAmount: 25, // 25 USDC reward
        timeLimit: 720, // 12 minutes
        questions: [
            {
                id: 1,
                question: "What is a reentrancy attack?",
                options: [
                    "Logging in multiple times",
                    "A vulnerability where a function can be called recursively before completing",
                    "A password reset attack",
                    "A DNS attack"
                ],
                correctAnswer: 1,
                points: 25
            },
            {
                id: 2,
                question: "What is the purpose of an audit in smart contracts?",
                options: [
                    "To check spelling errors",
                    "To identify security vulnerabilities and bugs",
                    "To improve UI design",
                    "To add new features"
                ],
                correctAnswer: 1,
                points: 25
            },
            {
                id: 3,
                question: "What is integer overflow?",
                options: [
                    "A math calculation error",
                    "When a number exceeds its maximum storage capacity",
                    "A network congestion issue",
                    "A wallet backup problem"
                ],
                correctAnswer: 1,
                points: 25
            },
            {
                id: 4,
                question: "Why should smart contracts be immutable?",
                options: [
                    "To save storage space",
                    "To prevent unauthorized changes and ensure trust",
                    "To make them faster",
                    "To reduce gas fees"
                ],
                correctAnswer: 1,
                points: 25
            }
        ]
    }
];

/**
 * Get a quiz by ID
 */
export const getStaticQuiz = (quizId) => {
    const quiz = STATIC_QUIZZES.find(q => q.id === parseInt(quizId));
    return quiz || null;
};

/**
 * Get all available quizzes
 */
export const getAllStaticQuizzes = () => {
    return STATIC_QUIZZES.map(quiz => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        category: quiz.category,
        difficulty: quiz.difficulty,
        rewardAmount: quiz.rewardAmount,
        questionCount: quiz.questions.length,
        timeLimit: quiz.timeLimit
    }));
};

/**
 * Calculate quiz score
 */
export const calculateQuizScore = (quiz, userAnswers) => {
    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    quiz.questions.forEach((question, index) => {
        totalPoints += question.points;
        if (userAnswers[index] === question.correctAnswer) {
            correctCount++;
            earnedPoints += question.points;
        }
    });

    const percentage = (earnedPoints / totalPoints) * 100;
    const passed = percentage >= quiz.passingScore;

    return {
        correctCount,
        totalQuestions: quiz.questions.length,
        earnedPoints,
        totalPoints,
        percentage: Math.round(percentage),
        passed
    };
};
