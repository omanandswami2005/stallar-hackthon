export const demoDataService = {
    // Generate sample quiz content
    getSampleQuizzes() {
        return [
            {
                id: 1,
                title: "Blockchain Fundamentals",
                description: "Test your understanding of basic blockchain concepts and terminology",
                category: "blockchain",
                difficulty: "beginner",
                reward_amount: 25,
                time_limit: 300, // 5 minutes
                questions: [
                    {
                        id: 1,
                        question: "What is a blockchain?",
                        type: "multiple_choice",
                        options: [
                            "A centralized database",
                            "A distributed ledger technology",
                            "A type of cryptocurrency",
                            "A programming language"
                        ],
                        correct_answer: 1,
                        explanation: "A blockchain is a distributed ledger technology that maintains a continuously growing list of records, called blocks, which are linked and secured using cryptography."
                    },
                    {
                        id: 2,
                        question: "What is the primary purpose of mining in blockchain networks?",
                        type: "multiple_choice",
                        options: [
                            "To create new cryptocurrencies",
                            "To validate transactions and secure the network",
                            "To store data permanently",
                            "To connect different blockchains"
                        ],
                        correct_answer: 1,
                        explanation: "Mining serves to validate transactions and secure the network by solving complex mathematical problems, ensuring the integrity of the blockchain."
                    },
                    {
                        id: 3,
                        question: "What does 'decentralized' mean in the context of blockchain?",
                        type: "multiple_choice",
                        options: [
                            "Controlled by a single entity",
                            "Distributed across multiple nodes without central authority",
                            "Stored in the cloud",
                            "Managed by governments"
                        ],
                        correct_answer: 1,
                        explanation: "Decentralized means the network is distributed across multiple nodes without a central controlling authority, making it more resistant to censorship and single points of failure."
                    },
                    {
                        id: 4,
                        question: "What is a smart contract?",
                        type: "multiple_choice",
                        options: [
                            "A legal document stored digitally",
                            "Self-executing code with terms directly written into code",
                            "A type of cryptocurrency wallet",
                            "A blockchain consensus mechanism"
                        ],
                        correct_answer: 1,
                        explanation: "A smart contract is self-executing code with the terms of the agreement directly written into lines of code, automatically executing when predetermined conditions are met."
                    },
                    {
                        id: 5,
                        question: "Which consensus mechanism does Bitcoin use?",
                        type: "multiple_choice",
                        options: [
                            "Proof of Stake",
                            "Proof of Work",
                            "Delegated Proof of Stake",
                            "Proof of Authority"
                        ],
                        correct_answer: 1,
                        explanation: "Bitcoin uses Proof of Work (PoW) consensus mechanism, where miners compete to solve complex mathematical problems to validate transactions and create new blocks."
                    }
                ]
            },
            {
                id: 2,
                title: "Stellar Network Basics",
                description: "Learn about the Stellar blockchain network and its unique features",
                category: "blockchain",
                difficulty: "intermediate",
                reward_amount: 35,
                time_limit: 420, // 7 minutes
                questions: [
                    {
                        id: 1,
                        question: "What is the native cryptocurrency of the Stellar network?",
                        type: "multiple_choice",
                        options: [
                            "Bitcoin (BTC)",
                            "Ethereum (ETH)",
                            "Lumens (XLM)",
                            "Ripple (XRP)"
                        ],
                        correct_answer: 2,
                        explanation: "Lumens (XLM) is the native cryptocurrency of the Stellar network, used to pay transaction fees and maintain accounts on the network."
                    },
                    {
                        id: 2,
                        question: "What is the primary purpose of the Stellar network?",
                        type: "multiple_choice",
                        options: [
                            "Smart contract execution",
                            "Cross-border payments and asset tokenization",
                            "Decentralized file storage",
                            "Gaming and NFTs"
                        ],
                        correct_answer: 1,
                        explanation: "Stellar is designed primarily for cross-border payments and asset tokenization, enabling fast and low-cost international money transfers."
                    },
                    {
                        id: 3,
                        question: "What consensus mechanism does Stellar use?",
                        type: "multiple_choice",
                        options: [
                            "Proof of Work",
                            "Proof of Stake",
                            "Stellar Consensus Protocol (SCP)",
                            "Delegated Proof of Stake"
                        ],
                        correct_answer: 2,
                        explanation: "Stellar uses the Stellar Consensus Protocol (SCP), a federated Byzantine agreement system that doesn't require mining or staking."
                    },
                    {
                        id: 4,
                        question: "What is an anchor in the Stellar ecosystem?",
                        type: "multiple_choice",
                        options: [
                            "A type of smart contract",
                            "A consensus validator",
                            "An entity that issues assets on Stellar",
                            "A wallet application"
                        ],
                        correct_answer: 2,
                        explanation: "An anchor is a trusted entity that issues assets on the Stellar network, typically representing real-world assets like fiat currencies or commodities."
                    },
                    {
                        id: 5,
                        question: "How long does a typical Stellar transaction take to confirm?",
                        type: "multiple_choice",
                        options: [
                            "10 minutes",
                            "1 hour",
                            "3-5 seconds",
                            "24 hours"
                        ],
                        correct_answer: 2,
                        explanation: "Stellar transactions typically confirm in 3-5 seconds, making it one of the fastest blockchain networks for payments."
                    }
                ]
            },
            {
                id: 3,
                title: "JavaScript Programming Fundamentals",
                description: "Test your knowledge of JavaScript basics and ES6+ features",
                category: "programming",
                difficulty: "beginner",
                reward_amount: 30,
                time_limit: 600, // 10 minutes
                questions: [
                    {
                        id: 1,
                        question: "Which of the following is the correct way to declare a variable in JavaScript?",
                        type: "multiple_choice",
                        options: [
                            "variable myVar = 5;",
                            "let myVar = 5;",
                            "declare myVar = 5;",
                            "var myVar := 5;"
                        ],
                        correct_answer: 1,
                        explanation: "In modern JavaScript, 'let' is the preferred way to declare variables. 'var' also works but has different scoping rules."
                    },
                    {
                        id: 2,
                        question: "What does the '===' operator do in JavaScript?",
                        type: "multiple_choice",
                        options: [
                            "Assigns a value",
                            "Compares values with type coercion",
                            "Compares values and types strictly",
                            "Performs mathematical addition"
                        ],
                        correct_answer: 2,
                        explanation: "The '===' operator performs strict equality comparison, checking both value and type without any type coercion."
                    },
                    {
                        id: 3,
                        question: "Which method is used to add an element to the end of an array?",
                        type: "multiple_choice",
                        options: [
                            "array.add()",
                            "array.append()",
                            "array.push()",
                            "array.insert()"
                        ],
                        correct_answer: 2,
                        explanation: "The push() method adds one or more elements to the end of an array and returns the new length of the array."
                    },
                    {
                        id: 4,
                        question: "What is the output of: console.log(typeof null)?",
                        type: "multiple_choice",
                        options: [
                            "'null'",
                            "'undefined'",
                            "'object'",
                            "'boolean'"
                        ],
                        correct_answer: 2,
                        explanation: "This is a well-known JavaScript quirk. typeof null returns 'object', which is considered a bug in the language but is maintained for backward compatibility."
                    },
                    {
                        id: 5,
                        question: "Which ES6 feature allows you to extract values from arrays or objects?",
                        type: "multiple_choice",
                        options: [
                            "Destructuring",
                            "Template literals",
                            "Arrow functions",
                            "Promises"
                        ],
                        correct_answer: 0,
                        explanation: "Destructuring assignment allows you to extract values from arrays or properties from objects into distinct variables using a syntax that mirrors array and object literals."
                    }
                ]
            },
            {
                id: 4,
                title: "React Development Concepts",
                description: "Assess your understanding of React components, hooks, and state management",
                category: "programming",
                difficulty: "intermediate",
                reward_amount: 40,
                time_limit: 480, // 8 minutes
                questions: [
                    {
                        id: 1,
                        question: "What is JSX in React?",
                        type: "multiple_choice",
                        options: [
                            "A JavaScript library",
                            "A syntax extension for JavaScript",
                            "A CSS framework",
                            "A database query language"
                        ],
                        correct_answer: 1,
                        explanation: "JSX is a syntax extension for JavaScript that allows you to write HTML-like code in your JavaScript files, making React components more readable."
                    },
                    {
                        id: 2,
                        question: "Which hook is used to manage state in functional components?",
                        type: "multiple_choice",
                        options: [
                            "useEffect",
                            "useState",
                            "useContext",
                            "useReducer"
                        ],
                        correct_answer: 1,
                        explanation: "useState is the primary hook for managing local state in functional components, returning the current state value and a function to update it."
                    },
                    {
                        id: 3,
                        question: "When does the useEffect hook run?",
                        type: "multiple_choice",
                        options: [
                            "Only on component mount",
                            "Only on component unmount",
                            "After every render by default",
                            "Only when state changes"
                        ],
                        correct_answer: 2,
                        explanation: "By default, useEffect runs after every render (both mount and update). You can control this behavior with the dependency array."
                    },
                    {
                        id: 4,
                        question: "What is the purpose of the key prop in React lists?",
                        type: "multiple_choice",
                        options: [
                            "To style list items",
                            "To help React identify which items have changed",
                            "To sort the list items",
                            "To add event listeners"
                        ],
                        correct_answer: 1,
                        explanation: "The key prop helps React identify which items have changed, been added, or removed, enabling efficient re-rendering of lists."
                    },
                    {
                        id: 5,
                        question: "What is prop drilling in React?",
                        type: "multiple_choice",
                        options: [
                            "A performance optimization technique",
                            "Passing props through multiple component levels",
                            "A method to validate props",
                            "A way to create reusable components"
                        ],
                        correct_answer: 1,
                        explanation: "Prop drilling refers to the process of passing props through multiple levels of components to reach a deeply nested component that needs the data."
                    }
                ]
            },
            {
                id: 5,
                title: "Critical Thinking & Problem Solving",
                description: "Evaluate your analytical and logical reasoning skills",
                category: "aptitude",
                difficulty: "intermediate",
                reward_amount: 20,
                time_limit: 900, // 15 minutes
                questions: [
                    {
                        id: 1,
                        question: "If all roses are flowers, and some flowers are red, which statement must be true?",
                        type: "multiple_choice",
                        options: [
                            "All roses are red",
                            "Some roses are red",
                            "All flowers are roses",
                            "None of the above can be determined"
                        ],
                        correct_answer: 3,
                        explanation: "From the given statements, we cannot determine the color of roses. We only know roses are flowers and some flowers are red, but we don't know if roses are among the red flowers."
                    },
                    {
                        id: 2,
                        question: "A company's profits increased by 20% in Year 1 and decreased by 20% in Year 2. What is the overall change?",
                        type: "multiple_choice",
                        options: [
                            "No change (0%)",
                            "4% decrease",
                            "4% increase",
                            "20% decrease"
                        ],
                        correct_answer: 1,
                        explanation: "Starting with 100: after 20% increase = 120, after 20% decrease = 120 × 0.8 = 96. The overall change is a 4% decrease."
                    },
                    {
                        id: 3,
                        question: "In a sequence: 2, 6, 12, 20, 30, ... What is the next number?",
                        type: "multiple_choice",
                        options: [
                            "40",
                            "42",
                            "44",
                            "46"
                        ],
                        correct_answer: 1,
                        explanation: "The pattern is n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, so 6×7=42."
                    },
                    {
                        id: 4,
                        question: "If it takes 5 machines 5 minutes to make 5 widgets, how long does it take 100 machines to make 100 widgets?",
                        type: "multiple_choice",
                        options: [
                            "5 minutes",
                            "20 minutes",
                            "100 minutes",
                            "500 minutes"
                        ],
                        correct_answer: 0,
                        explanation: "Each machine makes 1 widget in 5 minutes. So 100 machines will make 100 widgets in 5 minutes (each machine still takes 5 minutes per widget)."
                    },
                    {
                        id: 5,
                        question: "A bat and ball cost $1.10 total. The bat costs $1 more than the ball. How much does the ball cost?",
                        type: "multiple_choice",
                        options: [
                            "$0.10",
                            "$0.05",
                            "$0.15",
                            "$0.20"
                        ],
                        correct_answer: 1,
                        explanation: "If the ball costs x, then the bat costs x + $1. So x + (x + $1) = $1.10, which gives 2x = $0.10, so x = $0.05."
                    }
                ]
            },
            {
                id: 6,
                title: "Data Structures & Algorithms",
                description: "Test your knowledge of fundamental computer science concepts",
                category: "computer_science",
                difficulty: "advanced",
                reward_amount: 50,
                time_limit: 720, // 12 minutes
                questions: [
                    {
                        id: 1,
                        question: "What is the time complexity of binary search?",
                        type: "multiple_choice",
                        options: [
                            "O(n)",
                            "O(log n)",
                            "O(n log n)",
                            "O(n²)"
                        ],
                        correct_answer: 1,
                        explanation: "Binary search has O(log n) time complexity because it eliminates half of the remaining elements in each step."
                    },
                    {
                        id: 2,
                        question: "Which data structure uses LIFO (Last In, First Out) principle?",
                        type: "multiple_choice",
                        options: [
                            "Queue",
                            "Stack",
                            "Array",
                            "Linked List"
                        ],
                        correct_answer: 1,
                        explanation: "A stack follows the LIFO principle where the last element added is the first one to be removed."
                    },
                    {
                        id: 3,
                        question: "What is the worst-case time complexity of QuickSort?",
                        type: "multiple_choice",
                        options: [
                            "O(n log n)",
                            "O(n)",
                            "O(n²)",
                            "O(log n)"
                        ],
                        correct_answer: 2,
                        explanation: "QuickSort has O(n²) worst-case time complexity when the pivot is always the smallest or largest element, but O(n log n) average case."
                    },
                    {
                        id: 4,
                        question: "In a hash table, what is a collision?",
                        type: "multiple_choice",
                        options: [
                            "When the table is full",
                            "When two keys hash to the same index",
                            "When a key is not found",
                            "When the hash function fails"
                        ],
                        correct_answer: 1,
                        explanation: "A collision occurs when two different keys produce the same hash value, mapping to the same index in the hash table."
                    },
                    {
                        id: 5,
                        question: "What is the space complexity of merge sort?",
                        type: "multiple_choice",
                        options: [
                            "O(1)",
                            "O(log n)",
                            "O(n)",
                            "O(n log n)"
                        ],
                        correct_answer: 2,
                        explanation: "Merge sort requires O(n) additional space for the temporary arrays used during the merging process."
                    }
                ]
            }
        ];
    },

    // Generate sample scholarship pools
    getSamplePools() {
        return [
            {
                id: 1,
                name: "Computer Science Excellence Fund",
                description: "Supporting outstanding CS students with scholarships and learning rewards. This pool focuses on helping students master programming fundamentals, data structures, algorithms, and modern web development technologies.",
                target_amount: 5000,
                current_amount: 3750,
                status: "active",
                created_at: "2024-01-15T10:00:00Z",
                creator: {
                    id: 101,
                    first_name: "Sarah",
                    last_name: "Chen",
                    role: "contributor"
                },
                contributor_count: 15,
                scholarship_count: 8,
                category: "Computer Science",
                requirements: [
                    "Must be enrolled in a Computer Science program",
                    "Minimum GPA of 3.0",
                    "Complete blockchain fundamentals quiz with 80% score"
                ],
                recent_contributions: [
                    { amount: 250, contributor: "Tech Corp", date: "2024-02-20" },
                    { amount: 100, contributor: "Alumni Network", date: "2024-02-18" },
                    { amount: 500, contributor: "Sarah Chen", date: "2024-02-15" }
                ]
            },
            {
                id: 2,
                name: "Engineering Innovation Pool",
                description: "Fostering innovation in engineering education through blockchain rewards. This pool supports students pursuing mechanical, electrical, civil, and software engineering degrees.",
                target_amount: 8000,
                current_amount: 2400,
                status: "active",
                created_at: "2024-02-01T14:30:00Z",
                creator: {
                    id: 102,
                    first_name: "Marcus",
                    last_name: "Johnson",
                    role: "contributor"
                },
                contributor_count: 8,
                scholarship_count: 3,
                category: "Engineering",
                requirements: [
                    "Must be enrolled in an Engineering program",
                    "Demonstrate innovation through project portfolio",
                    "Complete technical aptitude assessment"
                ],
                recent_contributions: [
                    { amount: 400, contributor: "Engineering Firm", date: "2024-02-19" },
                    { amount: 200, contributor: "Marcus Johnson", date: "2024-02-10" }
                ]
            },
            {
                id: 3,
                name: "Data Science Bootcamp Fund",
                description: "Supporting students learning data science and analytics. This completed pool has successfully funded multiple students in their data science journey.",
                target_amount: 3000,
                current_amount: 3000,
                status: "completed",
                created_at: "2024-01-10T09:15:00Z",
                creator: {
                    id: 103,
                    first_name: "Elena",
                    last_name: "Rodriguez",
                    role: "graduate"
                },
                contributor_count: 12,
                scholarship_count: 15,
                category: "Data Science",
                requirements: [
                    "Interest in data science and analytics",
                    "Basic programming knowledge",
                    "Complete data analysis quiz series"
                ],
                recent_contributions: [
                    { amount: 300, contributor: "Data Analytics Co", date: "2024-01-25" },
                    { amount: 150, contributor: "Elena Rodriguez", date: "2024-01-20" }
                ]
            },
            {
                id: 4,
                name: "Blockchain Development Pool",
                description: "Encouraging blockchain and Web3 development skills among students. Learn Stellar, Ethereum, and other blockchain technologies.",
                target_amount: 4500,
                current_amount: 1200,
                status: "active",
                created_at: "2024-02-20T16:45:00Z",
                creator: {
                    id: 104,
                    first_name: "David",
                    last_name: "Kim",
                    role: "contributor"
                },
                contributor_count: 4,
                scholarship_count: 0,
                category: "Blockchain",
                requirements: [
                    "Interest in blockchain technology",
                    "Complete Stellar Network basics quiz",
                    "Submit a simple smart contract project"
                ],
                recent_contributions: [
                    { amount: 500, contributor: "Crypto Foundation", date: "2024-02-22" },
                    { amount: 300, contributor: "David Kim", date: "2024-02-20" }
                ]
            },
            {
                id: 5,
                name: "Women in Tech Scholarship",
                description: "Empowering women pursuing technology careers. This pool specifically supports female students in STEM fields.",
                target_amount: 6000,
                current_amount: 4200,
                status: "active",
                created_at: "2024-01-20T11:00:00Z",
                creator: {
                    id: 105,
                    first_name: "Priya",
                    last_name: "Patel",
                    role: "contributor"
                },
                contributor_count: 18,
                scholarship_count: 12,
                category: "Diversity & Inclusion",
                requirements: [
                    "Female student in STEM field",
                    "Demonstrate leadership potential",
                    "Complete diversity in tech quiz"
                ],
                recent_contributions: [
                    { amount: 600, contributor: "Women in Tech Org", date: "2024-02-21" },
                    { amount: 200, contributor: "Priya Patel", date: "2024-02-18" }
                ]
            }
        ];
    },

    // Generate demo user accounts
    getDemoUsers() {
        return [
            {
                id: 1,
                email: "student@university.edu",
                password: "demo123",
                first_name: "Alex",
                last_name: "Student",
                role: "student",
                verification_status: "verified",
                wallet_address: "GCKFBEIYTKP7QKD4CLFKD63KXQBMWQIW6UQPD5YCKM7HFZR2QLQN7AKD",
                profile: {
                    university: "Demo University",
                    major: "Computer Science",
                    graduation_year: 2025,
                    gpa: 3.7
                },
                stats: {
                    quizzes_completed: 8,
                    total_earned: 185,
                    scholarships_received: 2,
                    average_score: 87
                }
            },
            {
                id: 2,
                email: "contributor@company.com",
                password: "demo123",
                first_name: "Sarah",
                last_name: "Contributor",
                role: "contributor",
                verification_status: "verified",
                wallet_address: "GDQJUTQYK2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZR2QLQN7AKDCLFKD",
                profile: {
                    company: "Tech Corporation",
                    position: "Senior Developer",
                    years_experience: 8
                },
                stats: {
                    total_contributed: 2500,
                    pools_supported: 6,
                    students_helped: 15,
                    badges_earned: 5
                }
            },
            {
                id: 3,
                email: "graduate@alumni.edu",
                password: "demo123",
                first_name: "Marcus",
                last_name: "Graduate",
                role: "graduate",
                verification_status: "verified",
                wallet_address: "GAHK7EEG2WW6SOAMIUHF3RH2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZ",
                profile: {
                    university: "Demo University",
                    major: "Data Science",
                    graduation_year: 2023,
                    current_position: "Data Analyst"
                },
                stats: {
                    scholarships_received: 3,
                    amount_received: 750,
                    amount_contributed: 200,
                    pay_it_forward_ratio: 26.7
                }
            },
            {
                id: 4,
                email: "admin@stellarscholar.com",
                password: "admin123",
                first_name: "Admin",
                last_name: "User",
                role: "admin",
                verification_status: "verified",
                wallet_address: null,
                profile: {
                    department: "Platform Administration",
                    access_level: "full"
                },
                stats: {
                    users_verified: 156,
                    pools_approved: 23,
                    platform_oversight: true
                }
            }
        ];
    },

    // Generate sample transactions and activity
    getSampleActivity() {
        return [
            {
                id: 1,
                type: "quiz_completion",
                user_id: 1,
                user_name: "Alex Student",
                action: "completed",
                title: "Blockchain Fundamentals Quiz",
                description: "Scored 92% and earned 25 USDC",
                amount: 25,
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                success: true,
                transaction_id: "ABC123DEF456"
            },
            {
                id: 2,
                type: "contribution",
                user_id: 2,
                user_name: "Sarah Contributor",
                action: "contributed",
                title: "Computer Science Excellence Fund",
                description: "Contributed $250 to support CS students",
                amount: 250,
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                success: true,
                transaction_id: "DEF456GHI789"
            },
            {
                id: 3,
                type: "scholarship",
                user_id: 1,
                user_name: "Alex Student",
                action: "received",
                title: "Engineering Innovation Scholarship",
                description: "Awarded $150 scholarship for academic excellence",
                amount: 150,
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                success: true,
                transaction_id: "GHI789JKL012"
            },
            {
                id: 4,
                type: "pool_creation",
                user_id: 3,
                user_name: "Marcus Graduate",
                action: "created",
                title: "Data Science Bootcamp Fund",
                description: "Created new scholarship pool with $3000 target",
                amount: 3000,
                timestamp: new Date(Date.now() - 172800000).toISOString(),
                success: true,
                transaction_id: null
            },
            {
                id: 5,
                type: "quiz_completion",
                user_id: 1,
                user_name: "Alex Student",
                action: "completed",
                title: "JavaScript Programming Quiz",
                description: "Scored 78% and earned 30 USDC",
                amount: 30,
                timestamp: new Date(Date.now() - 259200000).toISOString(),
                success: true,
                transaction_id: "JKL012MNO345"
            }
        ];
    },

    // Generate platform statistics
    getPlatformStats() {
        return {
            totalUsers: 1247,
            verifiedUsers: 1156,
            pendingVerifications: 23,
            totalPools: 45,
            activePools: 32,
            completedPools: 8,
            totalContributions: 89650,
            totalScholarships: 67890,
            totalQuizzes: 156,
            quizCompletions: 2847,
            averageScore: 84.3,
            platformBalance: 21760,
            monthlyGrowth: {
                users: 12.5,
                contributions: 8.3,
                scholarships: 15.7,
                quizzes: 22.1
            },
            categoryBreakdown: {
                "Computer Science": { pools: 12, funding: 25000 },
                "Engineering": { pools: 8, funding: 18500 },
                "Data Science": { pools: 6, funding: 15000 },
                "Blockchain": { pools: 5, funding: 12000 },
                "Business": { pools: 4, funding: 8500 },
                "Mathematics": { pools: 3, funding: 6000 },
                "Other": { pools: 7, funding: 4650 }
            }
        };
    },

    // Initialize demo data in localStorage
    initializeDemoData() {
        const demoData = {
            quizzes: this.getSampleQuizzes(),
            pools: this.getSamplePools(),
            users: this.getDemoUsers(),
            activity: this.getSampleActivity(),
            stats: this.getPlatformStats(),
            initialized: true,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem('stellarscholar_demo_data', JSON.stringify(demoData));
        return demoData;
    },

    // Get demo data from localStorage or initialize if not exists
    getDemoData() {
        const stored = localStorage.getItem('stellarscholar_demo_data');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (error) {
                console.error('Failed to parse demo data:', error);
            }
        }
        return this.initializeDemoData();
    },

    // Reset demo data
    resetDemoData() {
        localStorage.removeItem('stellarscholar_demo_data');
        return this.initializeDemoData();
    },

    // Add demo quiz attempt
    addQuizAttempt(userId, quizId, score, answers) {
        const demoData = this.getDemoData();
        const attempt = {
            id: Date.now(),
            user_id: userId,
            quiz_id: quizId,
            score: score,
            answers: answers,
            completed_at: new Date().toISOString(),
            reward_earned: score >= 70 ? demoData.quizzes.find(q => q.id === quizId)?.reward_amount || 0 : 0
        };

        if (!demoData.quiz_attempts) {
            demoData.quiz_attempts = [];
        }
        demoData.quiz_attempts.push(attempt);

        localStorage.setItem('stellarscholar_demo_data', JSON.stringify(demoData));
        return attempt;
    },

    // Add demo contribution
    addContribution(userId, poolId, amount) {
        const demoData = this.getDemoData();
        const contribution = {
            id: Date.now(),
            user_id: userId,
            pool_id: poolId,
            amount: amount,
            created_at: new Date().toISOString(),
            stellar_transaction_id: `DEMO_TX_${Date.now()}`
        };

        if (!demoData.contributions) {
            demoData.contributions = [];
        }
        demoData.contributions.push(contribution);

        // Update pool current amount
        const pool = demoData.pools.find(p => p.id === poolId);
        if (pool) {
            pool.current_amount += amount;
            pool.contributor_count += 1;
        }

        localStorage.setItem('stellarscholar_demo_data', JSON.stringify(demoData));
        return contribution;
    }
};

// Additional pool methods for the demo data service\ndemoDataService.addPoolContribution = function(userId, poolId, amount, isAnonymous = false) {\n    const demoData = this.getDemoData();\n    const contribution = {\n        id: Date.now(),\n        userId,\n        poolId,\n        amount,\n        isAnonymous,\n        contributedAt: new Date().toISOString(),\n        transactionId: `demo_tx_${Date.now()}`\n    };\n    \n    if (!demoData.poolContributions) {\n        demoData.poolContributions = [];\n    }\n    demoData.poolContributions.push(contribution);\n    \n    // Update pool current amount\n    const pool = demoData.pools.find(p => p.id === poolId);\n    if (pool) {\n        pool.current_amount = (pool.current_amount || 0) + amount;\n        pool.contributor_count = (pool.contributor_count || 0) + 1;\n    }\n    \n    localStorage.setItem('stellarscholar_demo_data', JSON.stringify(demoData));\n    return contribution;\n};\n\ndemoDataService.getUserPoolContributions = function(userId) {\n    const demoData = this.getDemoData();\n    return (demoData.poolContributions || []).filter(c => c.userId === userId);\n};\n\ndemoDataService.getPoolContributors = function(poolId) {\n    const demoData = this.getDemoData();\n    const contributions = (demoData.poolContributions || []).filter(c => c.poolId === poolId);\n    const users = demoData.users;\n    \n    return contributions.map(contribution => {\n        const user = users.find(u => u.id === contribution.userId);\n        return {\n            ...contribution,\n            user: contribution.isAnonymous ? null : user\n        };\n    });\n};
