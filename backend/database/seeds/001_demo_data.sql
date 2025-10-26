-- Demo seed data for StellarScholar platform
-- This data is for demonstration purposes only

-- Insert demo quizzes
INSERT INTO quizzes (id, title, description, questions, category, reward_amount, passing_score) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'Blockchain Fundamentals',
    'Test your knowledge of basic blockchain concepts and terminology.',
    '[
        {
            "question": "What is a blockchain?",
            "options": [
                "A type of cryptocurrency",
                "A distributed ledger technology",
                "A mining algorithm",
                "A wallet application"
            ],
            "correctAnswer": 1,
            "explanation": "A blockchain is a distributed ledger technology that maintains a continuously growing list of records."
        },
        {
            "question": "What does decentralization mean in blockchain?",
            "options": [
                "Having one central authority",
                "Distributing control across multiple nodes",
                "Using only one computer",
                "Storing data in one location"
            ],
            "correctAnswer": 1,
            "explanation": "Decentralization means distributing control and data across multiple nodes rather than having a single central authority."
        },
        {
            "question": "What is a smart contract?",
            "options": [
                "A legal document",
                "Self-executing code on blockchain",
                "A type of cryptocurrency",
                "A mining reward"
            ],
            "correctAnswer": 1,
            "explanation": "A smart contract is self-executing code that runs on a blockchain and automatically enforces agreements."
        },
        {
            "question": "What is the purpose of consensus mechanisms?",
            "options": [
                "To create new cryptocurrencies",
                "To agree on the state of the blockchain",
                "To store private keys",
                "To send transactions"
            ],
            "correctAnswer": 1,
            "explanation": "Consensus mechanisms help network participants agree on the current state of the blockchain."
        },
        {
            "question": "What makes blockchain transactions immutable?",
            "options": [
                "They are encrypted",
                "They are linked and cryptographically secured",
                "They are stored in the cloud",
                "They require passwords"
            ],
            "correctAnswer": 1,
            "explanation": "Blockchain transactions are immutable because they are cryptographically linked and secured in blocks."
        }
    ]'::jsonb,
    'blockchain',
    0.5,
    70
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'JavaScript Basics',
    'Test your understanding of fundamental JavaScript concepts.',
    '[
        {
            "question": "What is the correct way to declare a variable in JavaScript?",
            "options": [
                "variable x = 5;",
                "let x = 5;",
                "declare x = 5;",
                "x := 5;"
            ],
            "correctAnswer": 1,
            "explanation": "The let keyword is the modern way to declare variables in JavaScript."
        },
        {
            "question": "What does === operator do in JavaScript?",
            "options": [
                "Assignment",
                "Loose equality comparison",
                "Strict equality comparison",
                "Not equal comparison"
            ],
            "correctAnswer": 2,
            "explanation": "The === operator performs strict equality comparison, checking both value and type."
        },
        {
            "question": "Which method is used to add an element to the end of an array?",
            "options": [
                "append()",
                "push()",
                "add()",
                "insert()"
            ],
            "correctAnswer": 1,
            "explanation": "The push() method adds one or more elements to the end of an array."
        },
        {
            "question": "What is a callback function?",
            "options": [
                "A function that calls itself",
                "A function passed as an argument to another function",
                "A function that returns a value",
                "A function with no parameters"
            ],
            "correctAnswer": 1,
            "explanation": "A callback function is a function passed as an argument to another function to be executed later."
        }
    ]'::jsonb,
    'coding',
    0.5,
    75
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    'Stellar Network Basics',
    'Learn about the Stellar blockchain network and its features.',
    '[
        {
            "question": "What is the native currency of the Stellar network?",
            "options": [
                "Bitcoin",
                "Ethereum",
                "Lumens (XLM)",
                "USDC"
            ],
            "correctAnswer": 2,
            "explanation": "Lumens (XLM) is the native cryptocurrency of the Stellar network."
        },
        {
            "question": "What is a trustline in Stellar?",
            "options": [
                "A connection between two accounts",
                "Permission to hold a specific asset",
                "A type of transaction",
                "A security feature"
            ],
            "correctAnswer": 1,
            "explanation": "A trustline is an explicit permission for an account to hold a specific non-native asset."
        },
        {
            "question": "How long do Stellar transactions typically take?",
            "options": [
                "10 minutes",
                "1 hour",
                "3-5 seconds",
                "24 hours"
            ],
            "correctAnswer": 2,
            "explanation": "Stellar transactions are confirmed in 3-5 seconds, making it very fast for payments."
        }
    ]'::jsonb,
    'blockchain',
    0.75,
    70
);

-- Note: User data will be created through the registration process
-- Pool data will be created through the application interface
-- This seed file focuses on quiz content for demo purposes