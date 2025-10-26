// Static Quiz Service for MVP
export const quizService = {
    // Static quiz data
    staticQuizzes: [
        {
            id: 'js-fundamentals',
            title: 'JavaScript Fundamentals',
            description: 'Test your knowledge of JavaScript basics',
            category: 'programming',
            difficulty_level: 'beginner',
            reward_amount: 10,
            passing_score: 70,
            time_limit_minutes: 15,
            attempted: false,
            passed: false,
            score: null,
            questions: [
                {
                    id: 1,
                    question_text: 'What is the correct way to declare a variable in JavaScript?',
                    options: ['var x = 5;', 'variable x = 5;', 'v x = 5;', 'declare x = 5;'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 2,
                    question_text: 'Which method is used to add an element to the end of an array?',
                    options: ['push()', 'add()', 'append()', 'insert()'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 3,
                    question_text: 'What does "=== " operator do in JavaScript?',
                    options: ['Assignment', 'Equality without type checking', 'Strict equality with type checking', 'Not equal'],
                    correct_answer: 2,
                    points: 1
                },
                {
                    id: 4,
                    question_text: 'How do you create a function in JavaScript?',
                    options: ['function myFunction() {}', 'create myFunction() {}', 'def myFunction() {}', 'function = myFunction() {}'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 5,
                    question_text: 'What is the result of "2" + 2 in JavaScript?',
                    options: ['4', '"22"', 'Error', 'undefined'],
                    correct_answer: 1,
                    points: 1
                }
            ]
        },
        {
            id: 'react-basics',
            title: 'React Basics',
            description: 'Learn about React component lifecycle and hooks',
            category: 'frontend',
            difficulty_level: 'intermediate',
            reward_amount: 15,
            passing_score: 75,
            time_limit_minutes: 20,
            attempted: false,
            passed: false,
            score: null,
            questions: [
                {
                    id: 1,
                    question_text: 'What is JSX?',
                    options: ['JavaScript XML', 'Java Syntax Extension', 'JSON Extended', 'JavaScript Extension'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 2,
                    question_text: 'Which hook is used for state management in functional components?',
                    options: ['useEffect', 'useState', 'useContext', 'useReducer'],
                    correct_answer: 1,
                    points: 1
                },
                {
                    id: 3,
                    question_text: 'What is the virtual DOM?',
                    options: ['A copy of the real DOM in memory', 'A new browser API', 'A React component', 'A JavaScript library'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 4,
                    question_text: 'How do you pass data from parent to child component?',
                    options: ['Through state', 'Through props', 'Through context', 'Through refs'],
                    correct_answer: 1,
                    points: 1
                }
            ]
        },
        {
            id: 'stellar-blockchain',
            title: 'Stellar Blockchain Basics',
            description: 'Understanding Stellar network and cryptocurrency',
            category: 'blockchain',
            difficulty_level: 'beginner',
            reward_amount: 20,
            passing_score: 80,
            time_limit_minutes: 25,
            attempted: false,
            passed: false,
            score: null,
            questions: [
                {
                    id: 1,
                    question_text: 'What is the native currency of Stellar network?',
                    options: ['XLM (Lumens)', 'BTC (Bitcoin)', 'ETH (Ethereum)', 'USDC'],
                    correct_answer: 0,
                    points: 1
                },
                {
                    id: 2,
                    question_text: 'What is the main purpose of Stellar network?',
                    options: ['Smart contracts', 'Cross-border payments', 'NFT marketplace', 'Gaming'],
                    correct_answer: 1,
                    points: 1
                },
                {
                    id: 3,
                    question_text: 'What consensus mechanism does Stellar use?',
                    options: ['Proof of Work', 'Proof of Stake', 'Stellar Consensus Protocol (SCP)', 'Delegated Proof of Stake'],
                    correct_answer: 2,
                    points: 1
                }
            ]
        }
    ],

    // Get all available quizzes
    async getQuizzes(category = null, limit = 10) {
        try {
            let quizzes = [...this.staticQuizzes];

            if (category) {
                quizzes = quizzes.filter(quiz => quiz.category === category);
            }

            if (limit) {
                quizzes = quizzes.slice(0, limit);
            }

            return {
                success: true,
                data: quizzes
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    // Get specific quiz by ID
    async getQuiz(quizId) {
        try {
            const quiz = this.staticQuizzes.find(q => q.id === quizId);

            if (!quiz) {
                return {
                    success: false,
                    error: 'Quiz not found'
                };
            }

            return {
                success: true,
                data: quiz
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    // Submit quiz attempt
    async submitQuizAttempt(quizId, answers, timeSpent = 0) {
        try {
            const quiz = this.staticQuizzes.find(q => q.id === quizId);

            if (!quiz) {
                return {
                    success: false,
                    error: 'Quiz not found'
                };
            }

            // Calculate score
            let correctAnswers = 0;
            const totalQuestions = quiz.questions.length;

            quiz.questions.forEach((question, index) => {
                if (answers[index] === question.correct_answer) {
                    correctAnswers++;
                }
            });

            const score = Math.round((correctAnswers / totalQuestions) * 100);
            const passed = score >= quiz.passing_score;
            const rewardEarned = passed ? quiz.reward_amount : 0;

            // Update quiz status (in real app, this would be saved to database)
            quiz.attempted = true;
            quiz.passed = passed;
            quiz.score = score;

            // Store in localStorage for persistence during session
            const attempts = JSON.parse(localStorage.getItem('quizAttempts') || '[]');
            const attempt = {
                quizId,
                answers,
                score,
                passed,
                rewardEarned,
                timeSpent,
                completedAt: new Date().toISOString()
            };
            attempts.push(attempt);
            localStorage.setItem('quizAttempts', JSON.stringify(attempts));

            return {
                success: true,
                data: {
                    score,
                    passed,
                    rewardEarned,
                    correctAnswers,
                    totalQuestions,
                    passingScore: quiz.passing_score,
                    feedback: passed
                        ? `Congratulations! You earned ${rewardEarned} USDC!`
                        : `You need ${quiz.passing_score}% to pass. Try again!`
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    // Get user's quiz attempts
    async getUserAttempts(limit = 10) {
        try {
            const attempts = JSON.parse(localStorage.getItem('quizAttempts') || '[]');

            // Add quiz details to attempts
            const attemptsWithQuizData = attempts.map(attempt => {
                const quiz = this.staticQuizzes.find(q => q.id === attempt.quizId);
                return {
                    ...attempt,
                    quiz: quiz ? {
                        title: quiz.title,
                        category: quiz.category,
                        reward_amount: quiz.reward_amount
                    } : null
                };
            });

            return {
                success: true,
                data: attemptsWithQuizData.slice(0, limit)
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    // Get quiz categories
    getCategories() {
        const categories = [...new Set(this.staticQuizzes.map(quiz => quiz.category))];
        return categories;
    },

    // Get user's total earnings
    getTotalEarnings() {
        const attempts = JSON.parse(localStorage.getItem('quizAttempts') || '[]');
        return attempts
            .filter(attempt => attempt.passed)
            .reduce((total, attempt) => total + attempt.rewardEarned, 0);
    }
};