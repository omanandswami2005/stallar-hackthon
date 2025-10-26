# StellarScholar Platform Setup Guide

## Project Structure Overview

```
stellar-scholar-platform/
├── frontend/                    # React Frontend Application
│   ├── src/                    # Source code
│   ├── public/                 # Static assets
│   ├── package.json           # Frontend dependencies
│   └── .env.example           # Environment template
├── backend/                     # Node.js Backend API
│   ├── routes/                # API endpoints
│   ├── services/              # Business logic
│   ├── middleware/            # Express middleware
│   ├── config/                # Configuration files
│   ├── package.json           # Backend dependencies
│   └── .env.example           # Environment template
├── smart-contracts/             # JavaScript Contract Stubs
│   ├── contracts/             # Contract implementations
│   ├── scripts/               # Deployment & testing
│   ├── package.json           # Contract dependencies
│   └── .env.example           # Environment template
└── docs/                        # Documentation
    ├── README.md              # Main documentation
    ├── API.md                 # API reference
    └── SETUP.md               # This setup guide
```

## Prerequisites

### Required Software

- **Node.js** 18+ and npm
- **Git** for version control
- **Freighter Wallet** browser extension
- **Code Editor** (VS Code recommended)

### Required Accounts

- **Stellar Testnet Account** with XLM for fees
- **Supabase Account** for database
- **GitHub Account** for code repository

## Step-by-Step Setup

### 1. Environment Setup

#### Clone and Navigate

```bash
git clone <repository-url>
cd stellar-scholar-platform
```

#### Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install

# Smart Contracts
cd ../smart-contracts
npm install
```

### 2. Database Setup (Supabase)

#### Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Note your project URL and API keys

#### Database Schema

```sql
-- Users table
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'student',
    wallet_address VARCHAR(56),
    verification_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Scholarship pools table
CREATE TABLE scholarship_pools (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_amount DECIMAL(10,2),
    current_amount DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    category VARCHAR(100),
    creator_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Pool contributions table
CREATE TABLE pool_contributions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pool_id UUID REFERENCES scholarship_pools(id),
    contributor_id UUID REFERENCES users(id),
    amount DECIMAL(10,2),
    stellar_transaction_id VARCHAR(64),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Quizzes table
CREATE TABLE quizzes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    difficulty VARCHAR(20),
    reward_amount DECIMAL(10,2) DEFAULT 0.5,
    time_limit INTEGER DEFAULT 300,
    questions JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Quiz attempts table
CREATE TABLE quiz_attempts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    quiz_id UUID REFERENCES quizzes(id),
    score INTEGER,
    answers JSONB,
    reward_earned DECIMAL(10,2),
    stellar_transaction_id VARCHAR(64),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Scholarship distributions table
CREATE TABLE scholarship_distributions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pool_id UUID REFERENCES scholarship_pools(id),
    recipient_id UUID REFERENCES users(id),
    amount DECIMAL(10,2),
    reason VARCHAR(255),
    stellar_transaction_id VARCHAR(64),
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### Row Level Security (RLS)

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE pool_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_distributions ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can read own data" ON users
    FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Anyone can read active pools
CREATE POLICY "Anyone can read active pools" ON scholarship_pools
    FOR SELECT USING (status = 'active');

-- Authenticated users can create pools
CREATE POLICY "Authenticated users can create pools" ON scholarship_pools
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

### 3. Stellar Testnet Setup

#### Create Testnet Account

```bash
# Using Stellar Laboratory (recommended)
# 1. Go to https://laboratory.stellar.org/#account-creator
# 2. Generate keypair
# 3. Fund account with Friendbot
# 4. Save secret key securely
```

#### Or use Stellar SDK

```javascript
const { Keypair } = require("@stellar/stellar-sdk");

// Generate new keypair
const keypair = Keypair.random();
console.log("Public Key:", keypair.publicKey());
console.log("Secret Key:", keypair.secret());

// Fund account at: https://friendbot.stellar.org
```

### 4. Environment Configuration

#### Backend Environment (.env)

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your values:

```env
# Server
PORT=3001
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_ANON_KEY=your_anon_key

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Stellar
STELLAR_NETWORK_URL=https://horizon-testnet.stellar.org
STELLAR_SECRET_KEY=your_stellar_secret_key
STELLAR_PUBLIC_KEY=your_stellar_public_key

# Contracts
DEFAULT_REWARD_AMOUNT=0.5
MINIMUM_QUIZ_SCORE=70
```

#### Frontend Environment (.env.local)

```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local`:

```env
# API
VITE_API_BASE_URL=http://localhost:3001/api

# Stellar
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_NETWORK_URL=https://horizon-testnet.stellar.org

# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# Features
VITE_ENABLE_DEMO_MODE=true
```

#### Smart Contracts Environment (.env)

```bash
cd smart-contracts
cp .env.example .env
```

Edit `.env`:

```env
# Stellar
STELLAR_NETWORK_URL=https://horizon-testnet.stellar.org
STELLAR_DEPLOYER_SECRET=your_deployer_secret_key

# Contract Config
DEFAULT_REWARD_AMOUNT=0.5
MINIMUM_QUIZ_SCORE=70
```

### 5. Deploy Smart Contracts

```bash
cd smart-contracts

# Run tests
npm run test

# Deploy contracts
npm run deploy
```

Expected output:

```
🚀 Starting StellarScholar Contract Deployment...
📦 Deploying Pool Contract...
✅ Pool Contract deployed successfully
🎁 Deploying Reward Contract...
✅ Reward Contract deployed successfully
🎉 Deployment completed successfully!
```

### 6. Start Development Servers

#### Terminal 1: Backend

```bash
cd backend
npm run dev
```

Expected output:

```
Server running on port 3001
Database connected
Contract Service initialized
```

#### Terminal 2: Frontend

```bash
cd frontend
npm run dev
```

Expected output:

```
VITE v5.0.8  ready in 1234 ms
➜  Local:   http://localhost:5173/
```

### 7. Verify Setup

#### Health Check Endpoints

```bash
# Backend health
curl http://localhost:3001/api/health

# Contract health
curl http://localhost:3001/api/contracts/health
```

#### Frontend Access

1. Open http://localhost:5173/
2. Navigate to `/demo` for demo content
3. Test user registration and login

### 8. Demo Data Setup

#### Load Sample Data

```bash
cd smart-contracts
node scripts/deploy.js
```

This creates:

- 3 sample scholarship pools
- Demo quiz content
- Test user accounts

#### Demo Accounts

```
Student: student@university.edu / demo123
Contributor: contributor@company.com / demo123
Graduate: graduate@alumni.edu / demo123
Admin: admin@stellarscholar.com / admin123
```

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Kill process on port 3001
npx kill-port 3001

# Or use different port
PORT=3002 npm run dev
```

#### Stellar Network Issues

```bash
# Check network status
curl https://horizon-testnet.stellar.org/

# Verify account funding
curl "https://horizon-testnet.stellar.org/accounts/YOUR_PUBLIC_KEY"
```

#### Database Connection Issues

```bash
# Test Supabase connection
curl -H "apikey: YOUR_ANON_KEY" \
     "https://your-project.supabase.co/rest/v1/users?select=*"
```

#### CORS Issues

- Ensure `CORS_ORIGIN` in backend matches frontend URL
- Check browser console for specific CORS errors
- Verify API endpoints are accessible

### Development Tips

#### Hot Reload

- Frontend: Automatic with Vite
- Backend: Uses nodemon for auto-restart
- Contracts: Manual restart required

#### Debugging

```bash
# Backend logs
tail -f backend/logs/app.log

# Enable debug mode
DEBUG=* npm run dev
```

#### Database Inspection

- Use Supabase dashboard
- Or connect with SQL client using connection string

## Production Deployment

### Environment Preparation

1. **Stellar Mainnet**: Switch to mainnet URLs and keys
2. **Production Database**: Use production Supabase instance
3. **Domain Setup**: Configure proper CORS origins
4. **SSL Certificates**: Ensure HTTPS for all endpoints

### Security Checklist

- [ ] Rotate all secret keys
- [ ] Enable rate limiting
- [ ] Configure proper CORS
- [ ] Set up monitoring
- [ ] Enable audit logging
- [ ] Test backup procedures

### Deployment Steps

1. Build frontend: `npm run build`
2. Deploy backend to cloud service
3. Deploy contracts to Stellar Mainnet
4. Update environment variables
5. Run health checks
6. Monitor for issues

## Support

### Getting Help

- Check troubleshooting section above
- Review API documentation in `docs/API.md`
- Test with demo accounts first
- Verify environment variables

### Development Resources

- [Stellar Documentation](https://developers.stellar.org/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev/)
- [Node.js Documentation](https://nodejs.org/docs/)

### Community

- Stellar Discord: [discord.gg/stellar](https://discord.gg/stellar)
- Supabase Discord: [discord.supabase.com](https://discord.supabase.com/)

---

**Next Steps**: After completing setup, explore the demo at `/demo` and review the API documentation to understand the platform's capabilities.
