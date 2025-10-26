# StellarScholar API Documentation

## Base URL

```
Development: http://localhost:3001/api
Production: https://api.stellarscholar.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

Error responses:

```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Authentication Endpoints

### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "student@university.edu",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student",
  "walletAddress": "GCKFBEIYTKP7QKD4CLFKD63KXQBMWQIW6UQPD5YCKM7HFZR2QLQN7AKD"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "student@university.edu",
      "firstName": "John",
      "lastName": "Doe",
      "role": "student",
      "verificationStatus": "pending"
    },
    "token": "jwt_token_here"
  }
}
```

### Login User

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@university.edu",
  "password": "securePassword123"
}
```

### Verify Wallet

```http
POST /api/auth/verify-wallet
Authorization: Bearer <token>
Content-Type: application/json

{
  "walletAddress": "GCKFBEIYTKP7QKD4CLFKD63KXQBMWQIW6UQPD5YCKM7HFZR2QLQN7AKD",
  "signature": "wallet_signature"
}
```

## Quiz Endpoints

### Get Available Quizzes

```http
GET /api/quizzes
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "quizzes": [
      {
        "id": "quiz_id",
        "title": "Blockchain Fundamentals",
        "description": "Test your blockchain knowledge",
        "category": "blockchain",
        "difficulty": "beginner",
        "rewardAmount": 0.5,
        "timeLimit": 300,
        "questionCount": 5,
        "completed": false
      }
    ]
  }
}
```

### Get Quiz Details

```http
GET /api/quizzes/:id
Authorization: Bearer <token>
```

### Submit Quiz Answers

```http
POST /api/quizzes/:id/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "answers": [0, 1, 2, 1, 0],
  "timeSpent": 245
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "score": 80,
    "passed": true,
    "rewardEarned": 0.5,
    "transactionId": "stellar_transaction_hash",
    "correctAnswers": [0, 1, 2, 1, 3],
    "explanations": ["...", "...", "..."]
  }
}
```

### Get Quiz Attempts

```http
GET /api/quizzes/attempts
Authorization: Bearer <token>
```

## Pool Endpoints

### Get Scholarship Pools

```http
GET /api/pools?status=active&category=computer-science&limit=10
Authorization: Bearer <token>
```

**Query Parameters:**

- `status`: active, completed, pending
- `category`: computer-science, engineering, etc.
- `limit`: number of results (default: 20)
- `offset`: pagination offset

### Create Scholarship Pool

```http
POST /api/pools
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Computer Science Excellence Fund",
  "description": "Supporting CS students with scholarships",
  "targetAmount": 5000,
  "category": "computer-science",
  "requirements": [
    "Must be enrolled in CS program",
    "Minimum GPA of 3.0"
  ]
}
```

### Contribute to Pool

```http
POST /api/pools/:id/contribute
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 100,
  "transactionId": "stellar_transaction_hash"
}
```

### Get Pool Details

```http
GET /api/pools/:id
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "pool": {
      "id": "pool_id",
      "name": "Computer Science Excellence Fund",
      "description": "Supporting CS students",
      "targetAmount": 5000,
      "currentAmount": 3750,
      "status": "active",
      "category": "computer-science",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "creator": {
        "firstName": "Sarah",
        "lastName": "Chen"
      },
      "contributorCount": 15,
      "scholarshipCount": 8,
      "recentContributions": [
        {
          "amount": 250,
          "contributor": "Anonymous",
          "date": "2024-01-15T10:00:00.000Z"
        }
      ]
    }
  }
}
```

## User Endpoints

### Get User Profile

```http
GET /api/users/profile
Authorization: Bearer <token>
```

### Update User Profile

```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "university": "MIT",
  "major": "Computer Science",
  "graduationYear": 2025
}
```

### Get User Dashboard Data

```http
GET /api/users/dashboard
Authorization: Bearer <token>
```

### Get User Contributions

```http
GET /api/users/contributions
Authorization: Bearer <token>
```

### Get User Scholarships

```http
GET /api/users/scholarships
Authorization: Bearer <token>
```

## Admin Endpoints

### Get Users for Verification

```http
GET /api/admin/users?status=pending&limit=20
Authorization: Bearer <admin_token>
```

### Verify User

```http
PUT /api/admin/users/:id/verify
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "approved": true,
  "reason": "Valid institutional email verified"
}
```

### Get Platform Statistics

```http
GET /api/admin/stats
Authorization: Bearer <admin_token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "totalUsers": 1247,
    "pendingVerifications": 23,
    "totalPools": 45,
    "activePools": 32,
    "totalContributions": 89650,
    "totalScholarships": 67890,
    "monthlyGrowth": {
      "users": 12.5,
      "contributions": 8.3,
      "scholarships": 15.7
    }
  }
}
```

### Get Audit Trail

```http
GET /api/admin/audit?page=1&limit=50&type=all
Authorization: Bearer <admin_token>
```

## Stellar Integration Endpoints

### Get Wallet Balance

```http
GET /api/stellar/balance/:walletAddress
Authorization: Bearer <token>
```

### Send Payment

```http
POST /api/stellar/payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipientAddress": "GDQJUTQYK2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZR2QLQN7AKD",
  "amount": 0.5,
  "asset": "USDC",
  "memo": "Quiz reward payment"
}
```

### Get Transaction History

```http
GET /api/stellar/transactions/:walletAddress?limit=20
Authorization: Bearer <token>
```

## Error Codes

| Code                     | Description                    |
| ------------------------ | ------------------------------ |
| `AUTH_REQUIRED`          | Authentication token required  |
| `AUTH_INVALID`           | Invalid or expired token       |
| `USER_NOT_FOUND`         | User does not exist            |
| `USER_NOT_VERIFIED`      | User account not verified      |
| `WALLET_NOT_CONNECTED`   | Wallet address not connected   |
| `INSUFFICIENT_BALANCE`   | Insufficient wallet balance    |
| `QUIZ_ALREADY_COMPLETED` | Quiz already completed by user |
| `QUIZ_NOT_FOUND`         | Quiz does not exist            |
| `POOL_NOT_FOUND`         | Pool does not exist            |
| `POOL_INACTIVE`          | Pool is not active             |
| `INVALID_CONTRIBUTION`   | Invalid contribution amount    |
| `TRANSACTION_FAILED`     | Stellar transaction failed     |
| `VALIDATION_ERROR`       | Request validation failed      |
| `RATE_LIMIT_EXCEEDED`    | Too many requests              |
| `SERVER_ERROR`           | Internal server error          |

## Rate Limiting

API endpoints are rate limited to prevent abuse:

- Authentication endpoints: 5 requests per minute
- Quiz submissions: 10 requests per hour
- Pool contributions: 20 requests per hour
- General endpoints: 100 requests per minute

## Webhooks

### Quiz Completion Webhook

Triggered when a user completes a quiz and earns a reward.

```json
{
  "event": "quiz.completed",
  "data": {
    "userId": "user_id",
    "quizId": "quiz_id",
    "score": 80,
    "rewardAmount": 0.5,
    "transactionId": "stellar_tx_hash"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Pool Contribution Webhook

Triggered when a contribution is made to a pool.

```json
{
  "event": "pool.contribution",
  "data": {
    "poolId": "pool_id",
    "contributorId": "user_id",
    "amount": 100,
    "transactionId": "stellar_tx_hash"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```
