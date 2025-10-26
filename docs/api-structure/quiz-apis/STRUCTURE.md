# Quiz API Structure

## 📁 Files & Locations

### Backend Routes

- **Main Route**: `backend/routes/quizzes.js`
- **Database Config**: `backend/config/database.js`
- **Middleware**: `backend/middleware/auth.js`
- **Validation**: Using `Joi` library

### Database Migrations

- `backend/database/migrations/004_create_quizzes_table.sql`
- `backend/database/migrations/005_create_quiz_attempts_table.sql`

### Services

- `backend/services/contractService.js` - Blockchain reward distribution
- `backend/services/sorobanService.js` - Stellar smart contract interactions

---

## 🗂️ Database Schema

### Tables Structure

#### 1. quizzes

```sql
CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    difficulty_level VARCHAR(20) DEFAULT 'beginner',
    reward_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    passing_score INTEGER NOT NULL DEFAULT 70,
    time_limit_minutes INTEGER DEFAULT 30,
    questions JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**

- `id` - Unique quiz identifier
- `title` - Quiz title (e.g., "JavaScript Fundamentals")
- `description` - Quiz description/overview
- `category` - Category (JavaScript, Python, Blockchain, etc.)
- `difficulty_level` - beginner | intermediate | advanced
- `reward_amount` - USDC reward for passing (default: 0)
- `passing_score` - Minimum score to pass (default: 70%)
- `time_limit_minutes` - Time limit (default: 30 mins)
- `questions` - JSONB array of question objects
- `is_active` - Whether quiz is available
- `created_by` - Admin who created the quiz

**Questions JSONB Structure:**

```javascript
[
  {
    questionText: "What is JavaScript?",
    options: [
      "A programming language",
      "A database",
      "An operating system",
      "A web browser",
    ],
    correctAnswer: 0, // Index of correct option
    explanation: "JavaScript is a programming language...",
  },
];
```

#### 2. quiz_attempts

```sql
CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    answers JSONB NOT NULL,
    score INTEGER NOT NULL,
    passed BOOLEAN NOT NULL,
    time_spent_seconds INTEGER,
    reward_paid BOOLEAN DEFAULT FALSE,
    stellar_transaction_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**

- `id` - Unique attempt identifier
- `quiz_id` - Reference to quiz
- `student_id` - Student who took the quiz
- `answers` - JSONB array of selected answer indices
- `score` - Percentage score (0-100)
- `passed` - Whether score >= passing_score
- `time_spent_seconds` - Time taken to complete
- `reward_paid` - Whether blockchain reward was distributed
- `stellar_transaction_id` - Blockchain transaction hash

**Answers JSONB Structure:**

```javascript
[0, 2, 1, 3, 0]; // Array of selected answer indices
```

**Constraints:**

- Student can retake quiz if they failed
- But cannot retake if they already passed

---

## 🛣️ API Endpoints Structure

### STUDENT ENDPOINTS (Requires Authentication)

#### GET /api/quizzes

**Purpose**: Get all available quizzes

**Authentication**: Bearer Token (Student)

**Query Parameters:**

```javascript
{
  category: string,  // optional filter
  limit: number      // default: 10
}
```

**Response:**

```javascript
{
  quizzes: [
    {
      id: "uuid",
      title: "JavaScript Fundamentals",
      description: "Test your JavaScript knowledge",
      category: "JavaScript",
      reward_amount: "0.50",
      passing_score: 70,
      created_at: "2025-01-15T00:00:00Z",
      attempted: true, // Has user attempted?
      passed: false, // Did user pass?
      score: 65, // User's score (if attempted)
    },
  ];
}
```

**Logic:**

1. Fetch all quizzes matching filters
2. For each quiz, check if current user has attempted it
3. Add attempt status (attempted, passed, score) to each quiz
4. Return enriched quiz list

#### GET /api/quizzes/:id

**Purpose**: Get specific quiz with questions

**Authentication**: Bearer Token (Student)

**Response (Not Attempted):**

```javascript
{
  quiz: {
    id: "uuid",
    title: "JavaScript Fundamentals",
    description: "Test your knowledge...",
    category: "JavaScript",
    reward_amount: "0.50",
    passing_score: 70,
    time_limit_minutes: 30,
    questions: [
      {
        questionText: "What is JavaScript?",
        options: [
          "A programming language",
          "A database",
          "An operating system",
          "A web browser"
        ],
        // Note: correctAnswer is NOT included in response
        explanation: "..."
      }
    ]
  }
}
```

**Response (Already Passed):**

```javascript
{
  error: "Quiz already completed",
  message: "You have already passed this quiz",
  attempt: {
    passed: true,
    score: 85,
    created_at: "2025-01-20T00:00:00Z"
  }
}
```

**Business Rule:**

- If student already passed, return 400 error
- Student cannot view questions if already passed
- Prevents retaking passed quizzes

#### POST /api/quizzes/:id/attempt

**Purpose**: Submit quiz attempt and get results

**Authentication**: Bearer Token (Student)

**Request Body:**

```javascript
{
  answers: [0, 2, 1, 3, 0],  // Array of selected answer indices
  timeSpent: 1200,            // Seconds (optional)
  stellarPublicKey: "GXXX..."  // Optional for blockchain rewards
}
```

**Validation (Joi Schema):**

```javascript
{
  answers: Joi.array()
    .items(Joi.number().integer().min(0))
    .required(),
  timeSpent: Joi.number().integer().min(0).optional(),
  stellarPublicKey: Joi.string().length(56).optional()
}
```

**Processing Logic:**

1. Check if user already passed (prevent retake)
2. Fetch quiz and questions
3. Validate answers.length === questions.length
4. Calculate score:
   ```javascript
   correctAnswers = 0;
   for (i = 0; i < questions.length; i++) {
     if (answers[i] === questions[i].correctAnswer) {
       correctAnswers++;
     }
   }
   score = (correctAnswers / questions.length) * 100;
   passed = score >= quiz.passing_score;
   ```
5. If passed AND stellarPublicKey provided:
   - Distribute blockchain reward via contractService
   - Record transaction hash
6. Save or update attempt in database
7. Return results

**Response (Passed):**

```javascript
{
  attempt: {
    id: "uuid",
    score: 85,
    passed: true,
    correctAnswers: 17,
    totalQuestions: 20,
    passingScore: 70,
    rewardEarned: 0.50,
    rewardTransactionHash: "stellar_tx_hash",
    timeSpent: 1200
  },
  message: "Congratulations! You passed with 85% and earned your reward!"
}
```

**Response (Failed):**

```javascript
{
  attempt: {
    id: "uuid",
    score: 65,
    passed: false,
    correctAnswers: 13,
    totalQuestions: 20,
    passingScore: 70,
    rewardEarned: 0,
    rewardTransactionHash: null,
    timeSpent: 1200
  },
  message: "You scored 65%. You need 70% to pass."
}
```

**Error Responses:**

```javascript
// Already passed
{
  error: "Quiz already completed",
  message: "You have already passed this quiz"
}

// Wrong number of answers
{
  error: "Invalid answers",
  message: "Expected 20 answers, got 15"
}

// Validation error
{
  error: "Validation failed",
  details: "answers is required"
}
```

#### GET /api/quizzes/meta/categories

**Purpose**: Get all available quiz categories

**Authentication**: Bearer Token

**Response:**

```javascript
{
  categories: [
    "JavaScript",
    "Python",
    "Blockchain",
    "Web Development",
    "Data Science",
  ];
}
```

**Logic:**

```sql
SELECT DISTINCT category FROM quizzes
```

#### GET /api/quizzes/user/attempts

**Purpose**: Get user's quiz attempt history

**Authentication**: Bearer Token (Student)

**Query Parameters:**

```javascript
{
  limit: number,          // default: 10
  passed: 'true' | 'false'  // optional filter
}
```

**Response:**

```javascript
{
  attempts: [
    {
      id: "uuid",
      score: 85,
      passed: true,
      reward_paid: true,
      stellar_transaction_id: "stellar_tx_hash",
      created_at: "2025-01-20T00:00:00Z",
      quiz_id: "uuid",
      title: "JavaScript Fundamentals",
      category: "JavaScript",
      reward_amount: "0.50",
    },
  ];
}
```

**Logic:**

```sql
SELECT
  qa.id, qa.score, qa.passed, qa.reward_paid,
  qa.stellar_transaction_id, qa.created_at,
  q.id AS quiz_id, q.title, q.category, q.reward_amount
FROM quiz_attempts qa
JOIN quizzes q ON q.id = qa.quiz_id
WHERE qa.student_id = ${currentUserId}
  AND (qa.passed = ${passedFilter} OR ${noFilter})
ORDER BY qa.created_at DESC
LIMIT ${limit}
```

---

### ADMIN ENDPOINTS (Requires Admin Role)

#### POST /api/quizzes

**Purpose**: Create new quiz

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  title: "React Hooks Deep Dive",
  description: "Master React Hooks with this comprehensive quiz",
  questions: [
    {
      questionText: "What is useState used for?",
      options: [
        "Managing state in functional components",
        "Making API calls",
        "Routing",
        "Styling components"
      ],
      correctAnswer: 0,
      explanation: "useState is a Hook that lets you add state to functional components"
    }
  ],
  category: "React",
  rewardAmount: 1.0,
  passingScore: 75
}
```

**Validation:**

- title is required
- questions must be array
- questions.length > 0
- Each question must have:
  - questionText (string)
  - options (array, length >= 2)
  - correctAnswer (number, 0 <= correctAnswer < options.length)
  - explanation (optional string)

**Response:**

```javascript
{
  message: "Quiz created successfully",
  quiz: {
    id: "uuid",
    title: "React Hooks Deep Dive",
    description: "...",
    category: "React",
    reward_amount: "1.00",
    passing_score: 75,
    created_by: "admin_uuid",
    created_at: "2025-01-27T00:00:00Z"
  }
}
```

**Default Values:**

- category: 'general' if not provided
- rewardAmount: 0.5 if not provided
- passingScore: 70 if not provided
- difficulty_level: 'beginner' if not provided
- time_limit_minutes: 30 if not provided
- is_active: true

---

## 🔄 Data Flow

### 1. Quiz Attempt Flow

```
Student → GET /api/quizzes
  ↓
View available quizzes with attempt status
  ↓
Student → GET /api/quizzes/:id
  ↓
Check if already passed
  ↓ (Not passed)
Return quiz questions
  ↓
Student takes quiz
  ↓
Student → POST /api/quizzes/:id/attempt
  ↓
Calculate score
  ↓
score >= passing_score?
  ↓ (YES)
Distribute blockchain reward (if stellarPublicKey provided)
  ↓
Save attempt (passed: true, reward_paid: true/false)
  ↓
Return success with reward info
  ↓ (NO)
Save attempt (passed: false)
  ↓
Return failure, allow retry
```

### 2. Blockchain Reward Flow

```
Quiz passed + stellarPublicKey provided
  ↓
contractService.distributeQuizReward({
  student: stellarPublicKey,
  quizId: quizId,
  score: score
})
  ↓
sorobanService.distributeReward(...)
  ↓
Smart Contract Execution on Stellar
  ↓
Return transaction hash
  ↓
Save to quiz_attempts.stellar_transaction_id
  ↓
Set reward_paid = true
```

**Error Handling:**

- If blockchain reward fails, still save the attempt
- User passed the quiz (achievement unlocked)
- Reward can be manually distributed later
- Log error for admin review

### 3. Quiz Creation Flow

```
Admin → POST /api/quizzes
  ↓
Validate input:
  - title present
  - questions is array
  - questions.length > 0
  - each question valid
  ↓
Insert into quizzes table
  ↓
Return created quiz
```

---

## 🎯 Business Rules

### Quiz Rules

1. **Questions Format**: Stored as JSONB array
2. **Correct Answer**: Index (0-based) of correct option
3. **Active Status**: Only active quizzes shown to students
4. **Categories**: Free-text, used for filtering
5. **Rewards**: Optional USDC amount for passing

### Attempt Rules

1. **No Retake if Passed**: Student cannot retake a passed quiz
2. **Unlimited Retries on Failure**: Can retry until passing
3. **Scoring**: (correctAnswers / totalQuestions) \* 100
4. **Passing**: score >= passing_score
5. **Blockchain Reward**: Only if passed AND stellarPublicKey provided
6. **Time Tracking**: Optional timeSpent field

### Reward Rules

1. **Distribution Trigger**: Quiz passed + stellarPublicKey present
2. **Idempotency**: One reward per passed quiz per student
3. **Failure Handling**: Continue if blockchain fails (manual retry later)
4. **Transaction Hash**: Stored for proof and tracking
5. **Amount**: Fixed reward_amount from quiz definition

---

## 🔒 Authentication & Authorization

### Middleware Chain

```javascript
// Student endpoints
router.get('/quizzes', authenticateToken, async (req, res) => {...})
router.post('/quizzes/:id/attempt', authenticateToken, async (req, res) => {...})

// Admin endpoints
router.post('/quizzes', authenticateToken, requireRole('admin'), async (req, res) => {...})
```

### JWT Token Required

```
Authorization: Bearer <jwt_token>
```

### Token Payload

```javascript
{
  userId: "uuid",
  email: "student@example.com",
  role: "student" | "admin",
  iat: 1234567890,
  exp: 1234567890
}
```

---

## 🧪 Validation

### Input Validation (Joi)

#### Quiz Attempt

```javascript
const quizAttemptSchema = Joi.object({
  answers: Joi.array().items(Joi.number().integer().min(0)).required(),
  timeSpent: Joi.number().integer().min(0).optional(),
  stellarPublicKey: Joi.string().length(56).optional(),
});
```

**Validation Errors:**

```javascript
{
  error: "Validation failed",
  details: "answers is required"
}
```

### Backend Validation

#### Answer Count

```javascript
if (answers.length !== questions.length) {
  return res.status(400).json({
    error: "Invalid answers",
    message: `Expected ${questions.length} answers, got ${answers.length}`,
  });
}
```

#### Quiz Not Found

```javascript
if (!quiz) {
  return res.status(404).json({
    error: "Quiz not found",
  });
}
```

#### Already Passed

```javascript
if (existingAttempt?.passed) {
  return res.status(400).json({
    error: "Quiz already completed",
    message: "You have already passed this quiz",
    attempt: existingAttempt,
  });
}
```

---

## 📊 Scoring Algorithm

### Score Calculation

```javascript
let correctAnswers = 0;

for (let i = 0; i < questions.length; i++) {
  if (answers[i] === questions[i].correctAnswer) {
    correctAnswers++;
  }
}

const score = Math.round((correctAnswers / questions.length) * 100);
const passed = score >= quiz.passing_score;
```

### Example

```
Quiz: 20 questions, passing score: 70%
Student answers: 17 correct

Calculation:
correctAnswers = 17
score = (17 / 20) * 100 = 85%
passed = 85 >= 70 = true
reward = quiz.reward_amount (if stellarPublicKey provided)
```

---

## 🔧 Error Handling

### Standard Error Format

```javascript
{
  error: "Error Type",
  message: "Detailed message",
  details: "Additional context"
}
```

### Common Errors

#### Quiz Not Found (404)

```javascript
{
  error: "Quiz not found";
}
```

#### Already Passed (400)

```javascript
{
  error: "Quiz already completed",
  message: "You have already passed this quiz",
  attempt: {
    passed: true,
    score: 85,
    created_at: "2025-01-20T00:00:00Z"
  }
}
```

#### Invalid Answers (400)

```javascript
{
  error: "Invalid answers",
  message: "Expected 20 answers, got 15"
}
```

#### Validation Error (400)

```javascript
{
  error: "Validation failed",
  details: "answers must be an array"
}
```

#### Blockchain Error (Handled Gracefully)

```javascript
// Blockchain fails but quiz attempt still saved
console.error("Blockchain reward distribution failed:", error);
// Continue with reward_paid = false
// Admin can manually retry distribution
```

---

## 🎨 Frontend Integration Points

### Quiz List Page

```javascript
// Fetch quizzes
GET /api/quizzes?category=JavaScript&limit=10

// Display with status
{
  title: "JavaScript Basics",
  attempted: true,
  passed: false,
  score: 65,
  reward_amount: "0.50"
}

// Button states:
// - Not attempted: "Start Quiz"
// - Attempted but failed: "Retry Quiz" (score: 65%)
// - Passed: "Completed ✓" (score: 85%, earned $0.50)
```

### Quiz Taking Page

```javascript
// Get quiz
GET /api/quizzes/:id

// Display questions, collect answers
const userAnswers = [0, 2, 1, 3, ...]

// Submit
POST /api/quizzes/:id/attempt
Body: {
  answers: userAnswers,
  timeSpent: elapsedSeconds,
  stellarPublicKey: walletAddress
}

// Show results
if (response.attempt.passed) {
  // Show success, reward earned
  // Display stellar transaction link
} else {
  // Show score, allow retry
}
```

### Quiz History Page

```javascript
// Fetch attempts
GET /api/quizzes/user/attempts?limit=20

// Display list of attempts with:
// - Quiz title
// - Score
// - Pass/Fail status
// - Reward earned
// - Transaction link
```

---

## 🧪 Testing Scenarios

### Test Case 1: Take Quiz and Pass

```
1. GET /api/quizzes → Find quiz
2. GET /api/quizzes/:id → Get questions
3. POST /api/quizzes/:id/attempt
   Body: { answers: [correct answers], stellarPublicKey: "G..." }
4. Expect: score >= 70, passed = true, rewardTransactionHash present
```

### Test Case 2: Take Quiz and Fail

```
1. POST /api/quizzes/:id/attempt
   Body: { answers: [wrong answers] }
2. Expect: score < 70, passed = false, rewardEarned = 0
3. POST /api/quizzes/:id/attempt (retry)
4. Should allow retry
```

### Test Case 3: Prevent Retake After Passing

```
1. POST /api/quizzes/:id/attempt → Pass
2. POST /api/quizzes/:id/attempt → Retry
3. Expect: 400 error "Quiz already completed"
```

### Test Case 4: Wrong Answer Count

```
1. POST /api/quizzes/:id/attempt
   Body: { answers: [1, 2] } // Quiz has 20 questions
2. Expect: 400 error "Expected 20 answers, got 2"
```

### Test Case 5: Admin Create Quiz

```
1. POST /api/quizzes
   Headers: { Authorization: "Bearer admin_token" }
   Body: { title, questions, category, rewardAmount }
2. Expect: 201 created, quiz returned
```

---

## 🚀 Quick Start

### 1. Create Sample Quiz

```javascript
POST / api / quizzes;
Authorization: Bearer <
  admin_token >
  {
    title: "JavaScript Basics",
    description: "Test your JavaScript fundamentals",
    category: "JavaScript",
    rewardAmount: 0.5,
    passingScore: 70,
    questions: [
      {
        questionText: "What is JavaScript?",
        options: ["A programming language", "A database", "An OS", "A browser"],
        correctAnswer: 0,
        explanation:
          "JavaScript is a programming language used for web development",
      },
    ],
  };
```

### 2. Take Quiz

```javascript
GET / api / quizzes;
GET / api / quizzes / { quizId };

POST / api / quizzes / { quizId } / attempt;
Authorization: Bearer <
  student_token >
  {
    answers: [0, 2, 1, 3],
    timeSpent: 300,
    stellarPublicKey: "GXXXXXXXXXX...",
  };
```

### 3. View Attempts

```javascript
GET /api/quizzes/user/attempts
Authorization: Bearer <student_token>
```

---

## 📈 Performance Considerations

### Query Optimization

```sql
-- Index on quiz_id for faster attempt lookups
CREATE INDEX idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);

-- Index on student_id for user's attempt history
CREATE INDEX idx_quiz_attempts_student_id ON quiz_attempts(student_id);

-- Composite index for checking passed status
CREATE INDEX idx_quiz_attempts_student_quiz ON quiz_attempts(student_id, quiz_id, passed);
```

### Caching Strategy

```javascript
// Cache quiz categories (rarely changes)
GET /api/quizzes/meta/categories
Cache-Control: max-age=3600

// Don't cache quiz content (may be updated)
GET /api/quizzes/:id
Cache-Control: no-cache
```

---

## 🔐 Security Considerations

### 1. Prevent Answer Leakage

- **Never send** `correctAnswer` to frontend
- Questions sent without correct answer index
- Correct answers only used server-side for scoring

### 2. Prevent Cheating

- Validate answers server-side (never trust client)
- Check answer count matches question count
- Enforce one-pass rule (can't retake if passed)

### 3. Rate Limiting

```javascript
// Prevent rapid quiz submissions
app.use(
  "/api/quizzes/:id/attempt",
  rateLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 3, // 3 attempts per minute
  })
);
```

### 4. Transaction Validation

- Verify stellar_transaction_id on blockchain
- Prevent duplicate reward claims
- Log all reward distributions

---

**Last Updated**: October 26, 2025
**Version**: 1.0 (MVP)
**Maintainer**: Development Team
