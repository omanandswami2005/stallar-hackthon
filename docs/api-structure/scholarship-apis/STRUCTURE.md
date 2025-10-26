# Scholarship Pool API Structure

## 📁 Files & Locations

### Backend Routes

- **Main Route**: `backend/routes/pools.js`
- **Admin Route**: `backend/routes/admin.js`
- **Database Config**: `backend/config/database.js`
- **Middleware**: `backend/middleware/auth.js`

### Database Migrations

- `backend/database/migrations/002_create_scholarship_pools_table.sql`
- `backend/database/migrations/003_create_pool_contributions_table.sql`
- `backend/database/migrations/006_create_scholarship_distributions_table.sql`
- `backend/database/migrations/007_create_scholarship_applications_table.sql`

### Tests

- `backend/test/pools.integration.test.js`
- `backend/test/admin.integration.test.js`

---

## 🗂️ Database Schema

### Tables Structure

#### 1. scholarship_pools

```sql
CREATE TABLE scholarship_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_amount DECIMAL(20,7) NOT NULL,
    current_balance DECIMAL(20,7) DEFAULT 0,
    category VARCHAR(100),
    deadline TIMESTAMP WITH TIME ZONE,
    creator_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**

- `id` - Unique pool identifier
- `name` - Pool name (e.g., "Computer Science Excellence Fund")
- `description` - Detailed description of pool purpose
- `target_amount` - Fundraising goal
- `current_balance` - Available funds for distribution
- `category` - Pool category (Technology, Engineering, etc.)
- `deadline` - Application deadline
- `creator_id` - Admin who created the pool
- `status` - active | paused | completed

#### 2. pool_contributions

```sql
CREATE TABLE pool_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES users(id),
    amount DECIMAL(20,7) NOT NULL,
    stellar_transaction_id VARCHAR(64),
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**

- `id` - Unique contribution identifier
- `pool_id` - Reference to scholarship pool
- `contributor_id` - User who made contribution
- `amount` - Contribution amount in USDC
- `stellar_transaction_id` - Blockchain transaction hash
- `is_anonymous` - Hide contributor name

#### 3. scholarship_applications

```sql
CREATE TABLE scholarship_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id),
    amount_requested DECIMAL(20,7) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    admin_notes TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(pool_id, student_id)
);
```

**Fields:**

- `id` - Unique application identifier
- `pool_id` - Reference to scholarship pool
- `student_id` - Student applicant
- `amount_requested` - Scholarship amount requested
- `reason` - Application essay/justification (min 50 chars)
- `status` - pending | approved | rejected
- `admin_notes` - Admin feedback/notes
- `reviewed_by` - Admin who reviewed
- `reviewed_at` - Review timestamp

**Constraints:**

- UNIQUE(pool_id, student_id) - One application per student per pool

#### 4. scholarship_distributions

```sql
CREATE TABLE scholarship_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(id),
    amount DECIMAL(20,7) NOT NULL,
    reason TEXT,
    stellar_transaction_id VARCHAR(64),
    distributed_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**

- `id` - Unique distribution identifier
- `pool_id` - Reference to scholarship pool
- `recipient_id` - Student recipient
- `amount` - Distribution amount
- `reason` - Distribution reason/notes
- `stellar_transaction_id` - Blockchain transaction hash
- `distributed_by` - Admin who distributed

---

## 🛣️ API Endpoints Structure

### PUBLIC ENDPOINTS (No Authentication)

#### GET /api/pools

**Purpose**: List all active scholarship pools with pagination

**Query Parameters:**

```javascript
{
  status: 'active' | 'paused' | 'completed',  // default: 'active'
  limit: number,                               // default: 10
  page: number,                                // default: 1
  category: string                             // optional filter
}
```

**Response:**

```javascript
{
  pools: [
    {
      id: "uuid",
      name: "Technology Scholarship Pool",
      description: "Supporting tech students",
      target_amount: "10000",
      current_balance: "5000",
      status: "active",
      category: "Technology",
      creator: {
        id: "uuid",
        first_name: "John",
        last_name: "Doe"
      },
      totalContributions: 5000,
      contributorCount: 15
    }
  ],
  pagination: {
    page: 1,
    limit: 10,
    total: 25,
    pages: 3
  }
}
```

#### GET /api/pools/:poolId

**Purpose**: Get detailed pool information

**Response:**

```javascript
{
  pool: {
    id: "uuid",
    name: "Technology Scholarship Pool",
    current_balance: "5000",
    contributions: [...],
    distributions: [...],
    stats: {
      totalContributions: 5000,
      totalDistributed: 2000,
      remainingBalance: 3000,
      contributorCount: 15,
      recipientCount: 3
    }
  }
}
```

#### GET /api/pools/:poolId/stats

**Purpose**: Get pool statistics

**Response:**

```javascript
{
  total_contributions: "20",
  contributor_count: "15",
  total_contributed: "5000",
  total_distributions: "3",
  recipient_count: "3",
  total_distributed: "2000",
  pending_applications: "5",
  approved_applications: "8",
  rejected_applications: "2"
}
```

#### GET /api/pools/:poolId/contributions

**Purpose**: Get pool contributions with pagination

**Response:**

```javascript
{
  contributions: [
    {
      id: "uuid",
      amount: "500",
      contributor_name: "Jane Smith",
      is_anonymous: false,
      created_at: "2025-01-15T00:00:00Z"
    }
  ],
  pagination: {...}
}
```

#### GET /api/pools/:poolId/distributions

**Purpose**: Get pool distributions

**Response:**

```javascript
[
  {
    id: "uuid",
    amount: "800",
    recipient_name: "Student Name",
    recipient_email: "student@email.com",
    reason: "Academic excellence",
    distributed_by_name: "Admin Name",
    created_at: "2025-01-20T00:00:00Z",
  },
];
```

---

### STUDENT ENDPOINTS (Requires Student Role)

#### POST /api/pools/:poolId/apply

**Purpose**: Submit scholarship application

**Authentication**: Bearer Token (Student)

**Request Body:**

```javascript
{
  amount_requested: 800,
  reason: "I need financial assistance for tuition fees. I maintain a 3.8 GPA..." // min 50 chars
}
```

**Validation:**

- amount_requested > 0
- reason.length >= 50
- Student hasn't already applied to this pool
- amount_requested <= pool.current_balance

**Response:**

```javascript
{
  message: "Application submitted successfully",
  application: {
    id: "uuid",
    pool_id: "uuid",
    student_id: "uuid",
    amount_requested: "800",
    reason: "...",
    status: "pending",
    created_at: "2025-01-25T00:00:00Z"
  }
}
```

**Error Codes:**

- `INVALID_AMOUNT` - Amount <= 0
- `INVALID_REASON` - Reason too short
- `POOL_NOT_FOUND` - Pool doesn't exist or not active
- `DUPLICATE_APPLICATION` - Already applied
- `AMOUNT_TOO_HIGH` - Exceeds pool balance

#### GET /api/pools/applications/me

**Purpose**: Get student's own applications

**Authentication**: Bearer Token (Student)

**Response:**

```javascript
{
  applications: [
    {
      id: "uuid",
      pool_name: "Technology Scholarship",
      pool_category: "Technology",
      pool_balance: "5000",
      amount_requested: "800",
      status: "pending",
      reason: "...",
      admin_notes: null,
      reviewed_by_name: null,
      created_at: "2025-01-25T00:00:00Z"
    }
  ],
  total: 3
}
```

#### POST /api/pools/:poolId/contribute

**Purpose**: Make contribution to pool

**Authentication**: Bearer Token (Any authenticated user)

**Request Body:**

```javascript
{
  amount: 500,
  stellar_transaction_id: "stellar_tx_hash",
  is_anonymous: false
}
```

**Validation:**

- amount > 0
- Pool must be active
- stellar_transaction_id is optional

**Response:**

```javascript
{
  message: "Contribution recorded successfully",
  contribution: {
    id: "uuid",
    pool_id: "uuid",
    contributor_id: "uuid",
    amount: "500",
    created_at: "2025-01-26T00:00:00Z"
  },
  newPoolBalance: 5500
}
```

#### GET /api/pools/contributions/me

**Purpose**: Get user's contribution history

**Authentication**: Bearer Token

**Response:**

```javascript
{
  contributions: [
    {
      id: "uuid",
      pool_name: "Technology Scholarship",
      pool_description: "...",
      pool_category: "Technology",
      amount: "500",
      created_at: "2025-01-15T00:00:00Z"
    }
  ],
  total: 5,
  total_amount: 2500
}
```

---

### ADMIN ENDPOINTS (Requires Admin Role)

#### POST /api/pools

**Purpose**: Create new scholarship pool

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  name: "New Scholarship Pool",
  description: "Supporting medical students",
  target_amount: 20000,
  category: "Medical",
  deadline: "2025-12-31"
}
```

**Response:**

```javascript
{
  id: "uuid",
  name: "New Scholarship Pool",
  current_balance: "0",
  status: "active",
  created_at: "2025-01-27T00:00:00Z"
}
```

#### PUT /api/pools/:poolId

**Purpose**: Update pool details

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  name: "Updated Pool Name",
  status: "paused",
  target_amount: 25000
}
```

#### DELETE /api/pools/:poolId

**Purpose**: Delete pool

**Authentication**: Bearer Token (Admin)

**Response:**

```javascript
{
  message: "Pool deleted successfully";
}
```

#### GET /admin/applications

**Purpose**: Get all scholarship applications

**Authentication**: Bearer Token (Admin)

**Query Parameters:**

```javascript
{
  status: 'pending' | 'approved' | 'rejected',  // optional
  pool_id: 'uuid',                              // optional
  limit: number,                                 // default: 50
  page: number                                   // default: 1
}
```

**Response:**

```javascript
{
  applications: [
    {
      id: "uuid",
      pool_name: "Technology Scholarship",
      pool_balance: "5000",
      student_name: "John Student",
      student_email: "student@email.com",
      institution: "MIT",
      major: "Computer Science",
      graduation_year: 2026,
      amount_requested: "800",
      reason: "...",
      status: "pending",
      created_at: "2025-01-25T00:00:00Z"
    }
  ],
  pagination: {...}
}
```

#### GET /admin/applications/:applicationId

**Purpose**: Get single application details

**Authentication**: Bearer Token (Admin)

**Response:**

```javascript
{
  id: "uuid",
  pool_name: "Technology Scholarship",
  pool_balance: "5000",
  student_name: "John Student",
  student_email: "student@email.com",
  institution: "MIT",
  major: "Computer Science",
  graduation_year: 2026,
  stellar_address: "GXXXXXXXXX...",
  amount_requested: "800",
  reason: "Detailed reason...",
  status: "pending"
}
```

#### POST /admin/applications/:applicationId/approve

**Purpose**: Approve scholarship application

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  amount: 800,                           // optional, defaults to amount_requested
  notes: "Approved based on merit",
  stellar_transaction_id: "stellar_tx"   // optional
}
```

**Validation:**

- Application must be in 'pending' status
- amount > 0
- Pool must have sufficient balance

**Response:**

```javascript
{
  message: "Application approved successfully",
  application: {
    id: "uuid",
    status: "approved",
    admin_notes: "Approved based on merit",
    reviewed_by: "admin_uuid",
    reviewed_at: "2025-01-28T00:00:00Z"
  },
  distribution: {
    id: "uuid",
    amount: "800"
  },
  amount_distributed: 800
}
```

**Error Codes:**

- `APPLICATION_NOT_FOUND` - Application doesn't exist or not pending
- `INVALID_AMOUNT` - Amount <= 0
- `INSUFFICIENT_BALANCE` - Pool balance < amount

#### POST /admin/applications/:applicationId/reject

**Purpose**: Reject scholarship application

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  reason: "Insufficient justification provided"; // min 10 chars
}
```

**Response:**

```javascript
{
  message: "Application rejected successfully",
  application: {
    id: "uuid",
    status: "rejected",
    admin_notes: "Insufficient justification",
    reviewed_at: "2025-01-28T00:00:00Z"
  }
}
```

#### POST /api/pools/:poolId/distribute

**Purpose**: Manual distribution (without application)

**Authentication**: Bearer Token (Admin)

**Request Body:**

```javascript
{
  recipient_id: "student_uuid",
  amount: 1000,
  reason: "Emergency financial aid",
  stellar_transaction_id: "stellar_tx"
}
```

#### GET /admin/distributions

**Purpose**: Get all distributions

**Authentication**: Bearer Token (Admin)

**Query Parameters:**

```javascript
{
  pool_id: 'uuid',  // optional filter
  limit: number,     // default: 50
  page: number       // default: 1
}
```

**Response:**

```javascript
{
  distributions: [
    {
      id: "uuid",
      pool_name: "Technology Scholarship",
      recipient_name: "John Student",
      recipient_email: "student@email.com",
      amount: "800",
      reason: "Academic excellence",
      distributed_by_name: "Admin Name",
      created_at: "2025-01-20T00:00:00Z"
    }
  ],
  pagination: {...}
}
```

#### GET /admin/scholarship-stats

**Purpose**: Get comprehensive scholarship statistics

**Authentication**: Bearer Token (Admin)

**Response:**

```javascript
{
  active_pools: "5",
  total_pools: "10",
  total_pool_balance: "50000",
  total_contributions: "50000",
  total_contributors: "45",
  total_distributed: "30000",
  total_recipients: "25",
  pending_applications: "15",
  approved_applications: "25",
  rejected_applications: "5",
  total_students: "100"
}
```

---

## 🔒 Authentication & Authorization

### Middleware Chain

```javascript
// Public endpoint
router.get('/pools', async (req, res) => {...})

// Authenticated endpoint
router.get('/pools/applications/me', authenticateToken, async (req, res) => {...})

// Role-specific endpoint
router.post('/pools', authenticateToken, requireRole('admin'), async (req, res) => {...})
router.post('/pools/:poolId/apply', authenticateToken, requireRole('student'), async (req, res) => {...})
```

### JWT Token Structure

```javascript
{
  userId: "uuid",
  email: "user@example.com",
  role: "student" | "admin" | "contributor" | "graduate",
  iat: 1234567890,
  exp: 1234567890
}
```

### Authorization Headers

```
Authorization: Bearer <jwt_token>
```

---

## 📊 Data Flow

### 1. Pool Creation Flow

```
Admin → POST /api/pools
  ↓
Validate input
  ↓
Insert into scholarship_pools
  ↓
Return pool with status 'active'
```

### 2. Contribution Flow

```
User → POST /api/pools/:poolId/contribute
  ↓
Validate pool is active
  ↓
Insert into pool_contributions
  ↓
Update scholarship_pools.current_balance (+amount)
  ↓
Return contribution record
```

### 3. Application Flow

```
Student → POST /api/pools/:poolId/apply
  ↓
Validate:
  - Pool active
  - No duplicate application
  - Amount reasonable
  - Reason sufficient
  ↓
Insert into scholarship_applications (status: 'pending')
  ↓
Return application record
```

### 4. Approval Flow

```
Admin → POST /admin/applications/:id/approve
  ↓
Validate:
  - Application is pending
  - Pool has sufficient balance
  ↓
BEGIN TRANSACTION
  ↓
Update scholarship_applications (status: 'approved')
  ↓
Insert into scholarship_distributions
  ↓
Update scholarship_pools.current_balance (-amount)
  ↓
COMMIT
  ↓
Return approval confirmation
```

### 5. Rejection Flow

```
Admin → POST /admin/applications/:id/reject
  ↓
Validate application is pending
  ↓
Update scholarship_applications (status: 'rejected')
  ↓
Return rejection confirmation
```

---

## 🎯 Business Rules

### Pool Rules

1. **Status Transitions**: active → paused → completed
2. **Balance Rules**: current_balance = SUM(contributions) - SUM(distributions)
3. **Creation**: Only admins can create pools
4. **Contributions**: Any authenticated user can contribute
5. **Target Amount**: Informational only, not enforced

### Application Rules

1. **One Per Pool**: Each student can only apply once per pool (UNIQUE constraint)
2. **Minimum Reason**: 50 characters required
3. **Amount Validation**: Cannot exceed pool's current balance
4. **Status States**: pending → approved | rejected (final states)
5. **Reapplication**: Not allowed once status is final

### Distribution Rules

1. **Balance Check**: Must have sufficient pool balance
2. **Status Update**: Application must be 'pending' to approve
3. **Atomic Operation**: Application update + Distribution creation + Balance update (transaction)
4. **Audit Trail**: Records distributed_by admin
5. **Blockchain**: Optional stellar_transaction_id for on-chain proof

### Contribution Rules

1. **Active Only**: Can only contribute to active pools
2. **Amount**: Must be positive
3. **Balance Update**: Immediately updates pool.current_balance
4. **Anonymous**: Optional flag to hide contributor identity
5. **Transaction ID**: Optional blockchain reference

---

## 🔧 Error Handling

### Standard Error Format

```javascript
{
  error: "Error Type",
  message: "Detailed error message",
  code: "ERROR_CODE",
  timestamp: "2025-01-28T00:00:00Z"
}
```

### Common Error Codes

- `POOL_NOT_FOUND` - Pool doesn't exist
- `APPLICATION_NOT_FOUND` - Application doesn't exist
- `DUPLICATE_APPLICATION` - Already applied to this pool
- `INSUFFICIENT_BALANCE` - Pool doesn't have enough funds
- `INVALID_AMOUNT` - Amount validation failed
- `INVALID_REASON` - Reason too short
- `AMOUNT_TOO_HIGH` - Requested amount exceeds pool balance
- `UNAUTHORIZED` - Missing or invalid token
- `FORBIDDEN` - Insufficient permissions

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication failed)
- `403` - Forbidden (authorization failed)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🧪 Testing

### Test Files Location

- `backend/test/pools.integration.test.js` - Pool endpoints
- `backend/test/admin.integration.test.js` - Admin endpoints

### Test Coverage

✅ Pool creation, retrieval, update, delete
✅ Contributions with balance updates
✅ Student applications with validation
✅ Duplicate application prevention
✅ Admin approval workflow
✅ Admin rejection workflow
✅ Distribution creation
✅ Statistics endpoints
✅ Pagination
✅ Authentication & authorization
✅ Error handling

### Running Tests

```bash
# Start server
cd backend
npm run dev

# Run tests (in another terminal)
npm test
```

---

## 📝 Implementation Checklist

### ✅ Completed

- [x] Database schema (4 tables)
- [x] All CRUD endpoints for pools
- [x] Contribution endpoints
- [x] Student application endpoints
- [x] Admin approval/rejection endpoints
- [x] Distribution tracking
- [x] Statistics endpoints
- [x] Authentication middleware
- [x] Role-based authorization
- [x] Input validation
- [x] Error handling
- [x] Integration tests
- [x] API documentation

### ⏳ Pending (Future Enhancements)

- [ ] Blockchain synchronization
- [ ] Email notifications
- [ ] File upload for applications
- [ ] Bulk operations
- [ ] Advanced search/filters
- [ ] Analytics dashboard
- [ ] Deadline enforcement
- [ ] Automatic pool expiry
- [ ] Payment receipts
- [ ] Tax certificates

---

## 🚀 Quick Start

### 1. Run Migrations

```bash
cd backend/database
psql -d your_database < migrations/002_create_scholarship_pools_table.sql
psql -d your_database < migrations/003_create_pool_contributions_table.sql
psql -d your_database < migrations/006_create_scholarship_distributions_table.sql
psql -d your_database < migrations/007_create_scholarship_applications_table.sql
```

### 2. Start Server

```bash
cd backend
npm run dev
```

### 3. Test Endpoints

```bash
# Get all pools
curl http://localhost:3001/api/pools

# Apply for scholarship (requires auth token)
curl -X POST http://localhost:3001/api/pools/{poolId}/apply \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount_requested": 800, "reason": "I need financial assistance..."}'
```

---

**Last Updated**: October 26, 2025
**Version**: 1.0 (MVP)
**Maintainer**: Development Team
