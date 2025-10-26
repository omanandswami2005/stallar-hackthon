-- Sample quiz data for demonstration
INSERT INTO quizzes (id, title, description, questions, reward_amount, passing_score, category) VALUES
(
    gen_random_uuid(),
    'Blockchain Fundamentals',
    'Test your understanding of basic blockchain concepts and how they apply to real-world scenarios.',
    '[
        {
            "question": "What is a blockchain?",
            "options": [
                "A type of cryptocurrency",
                "A distributed ledger technology",
                "A mining algorithm",
                "A wallet application"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What makes blockchain transactions secure?",
            "options": [
                "Password protection",
                "Cryptographic hashing and consensus mechanisms",
                "Bank verification",
                "Government oversight"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What is the main advantage of decentralization?",
            "options": [
                "Faster transactions",
                "Lower costs",
                "No single point of failure",
                "Better user interface"
            ],
            "correctAnswer": 2
        },
        {
            "question": "What is a smart contract?",
            "options": [
                "A legal document",
                "Self-executing code on the blockchain",
                "A type of cryptocurrency",
                "A mining reward"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What does ''consensus'' mean in blockchain?",
            "options": [
                "Everyone agrees on the transaction history",
                "All users have the same wallet",
                "Transactions are free",
                "The network is centralized"
            ],
            "correctAnswer": 0
        }
    ]'::jsonb,
    0.5,
    70,
    'blockchain'
),
(
    gen_random_uuid(),
    'Stellar Network Basics',
    'Learn about the Stellar blockchain network and its unique features for payments and asset issuance.',
    '[
        {
            "question": "What is the native currency of the Stellar network?",
            "options": [
                "Bitcoin",
                "Ethereum",
                "Lumens (XLM)",
                "USDC"
            ],
            "correctAnswer": 2
        },
        {
            "question": "What is a trustline in Stellar?",
            "options": [
                "A friendship connection",
                "Permission to hold a specific asset",
                "A type of smart contract",
                "A mining pool"
            ],
            "correctAnswer": 1
        },
        {
            "question": "How long do Stellar transactions typically take?",
            "options": [
                "10 minutes",
                "1 hour",
                "3-5 seconds",
                "24 hours"
            ],
            "correctAnswer": 2
        },
        {
            "question": "What is the Stellar Consensus Protocol (SCP)?",
            "options": [
                "A mining algorithm",
                "A federated Byzantine agreement system",
                "A wallet application",
                "A programming language"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What makes Stellar suitable for cross-border payments?",
            "options": [
                "High transaction fees",
                "Slow processing times",
                "Low fees and fast settlement",
                "Complex setup process"
            ],
            "correctAnswer": 2
        }
    ]'::jsonb,
    0.5,
    70,
    'blockchain'
),
(
    gen_random_uuid(),
    'JavaScript Programming Basics',
    'Test your knowledge of JavaScript fundamentals including variables, functions, and basic programming concepts.',
    '[
        {
            "question": "Which of the following is the correct way to declare a variable in JavaScript?",
            "options": [
                "variable x = 5;",
                "let x = 5;",
                "declare x = 5;",
                "x := 5;"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What does the ''==='' operator do in JavaScript?",
            "options": [
                "Assignment",
                "Loose equality comparison",
                "Strict equality comparison",
                "Not equal comparison"
            ],
            "correctAnswer": 2
        },
        {
            "question": "Which method is used to add an element to the end of an array?",
            "options": [
                "append()",
                "add()",
                "push()",
                "insert()"
            ],
            "correctAnswer": 2
        },
        {
            "question": "What is the result of ''typeof null'' in JavaScript?",
            "options": [
                "null",
                "undefined",
                "object",
                "boolean"
            ],
            "correctAnswer": 2
        },
        {
            "question": "How do you create a function in JavaScript?",
            "options": [
                "function myFunction() {}",
                "create function myFunction() {}",
                "def myFunction() {}",
                "function = myFunction() {}"
            ],
            "correctAnswer": 0
        }
    ]'::jsonb,
    0.5,
    70,
    'coding'
),
(
    gen_random_uuid(),
    'React Development Fundamentals',
    'Test your understanding of React concepts including components, state, and props.',
    '[
        {
            "question": "What is JSX in React?",
            "options": [
                "A JavaScript library",
                "A syntax extension for JavaScript",
                "A CSS framework",
                "A database query language"
            ],
            "correctAnswer": 1
        },
        {
            "question": "How do you pass data from parent to child component?",
            "options": [
                "Using state",
                "Using props",
                "Using context",
                "Using refs"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What hook is used to manage component state?",
            "options": [
                "useEffect",
                "useState",
                "useContext",
                "useReducer"
            ],
            "correctAnswer": 1
        },
        {
            "question": "When does useEffect run by default?",
            "options": [
                "Only on component mount",
                "Only on component unmount",
                "After every render",
                "Only when state changes"
            ],
            "correctAnswer": 2
        },
        {
            "question": "What is the virtual DOM?",
            "options": [
                "A real DOM element",
                "A JavaScript representation of the DOM",
                "A CSS framework",
                "A database"
            ],
            "correctAnswer": 1
        }
    ]'::jsonb,
    0.5,
    70,
    'coding'
),
(
    gen_random_uuid(),
    'Critical Thinking & Logic',
    'Assess your analytical and logical reasoning skills with these aptitude questions.',
    '[
        {
            "question": "If all roses are flowers, and some flowers fade quickly, which statement is definitely true?",
            "options": [
                "All roses fade quickly",
                "Some roses are flowers",
                "No roses fade quickly",
                "All flowers are roses"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What comes next in the sequence: 2, 6, 12, 20, 30, ?",
            "options": [
                "40",
                "42",
                "44",
                "46"
            ],
            "correctAnswer": 1
        },
        {
            "question": "If it takes 5 machines 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?",
            "options": [
                "5 minutes",
                "20 minutes",
                "100 minutes",
                "500 minutes"
            ],
            "correctAnswer": 0
        },
        {
            "question": "Which word does not belong: Apple, Orange, Banana, Carrot, Grape?",
            "options": [
                "Apple",
                "Orange",
                "Banana",
                "Carrot"
            ],
            "correctAnswer": 3
        },
        {
            "question": "If you rearrange the letters ''CIFAIPC'', you would have the name of a:",
            "options": [
                "City",
                "Animal",
                "Ocean",
                "Country"
            ],
            "correctAnswer": 2
        }
    ]'::jsonb,
    0.5,
    70,
    'aptitude'
),
(
    gen_random_uuid(),
    'Financial Literacy Basics',
    'Understanding personal finance, investments, and economic principles.',
    '[
        {
            "question": "What is compound interest?",
            "options": [
                "Interest paid only on the principal",
                "Interest paid on principal and previously earned interest",
                "A type of loan",
                "A banking fee"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What does diversification mean in investing?",
            "options": [
                "Putting all money in one investment",
                "Spreading investments across different assets",
                "Only investing in stocks",
                "Avoiding all risks"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What is inflation?",
            "options": [
                "Decrease in prices over time",
                "Increase in prices over time",
                "Stable prices",
                "Government spending"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What is a credit score used for?",
            "options": [
                "Measuring intelligence",
                "Assessing creditworthiness",
                "Calculating taxes",
                "Determining salary"
            ],
            "correctAnswer": 1
        },
        {
            "question": "What is the difference between a debit and credit card?",
            "options": [
                "No difference",
                "Debit uses your money, credit borrows money",
                "Credit uses your money, debit borrows money",
                "Both borrow money"
            ],
            "correctAnswer": 1
        }
    ]'::jsonb,
    0.5,
    70,
    'general'
);