# StellarScholar Platform Documentation

## Overview

StellarScholar is a Web3 Learn2Earn platform built on the Stellar blockchain that enables sustainable scholarship funding through a cyclical contribution system. Students earn cryptocurrency rewards by completing educational quizzes, while alumni and donors fund scholarship pools that create a self-sustaining educational ecosystem.

## Architecture

```
Student / Donor / Admin (Frontend UI)
             ↓
         (HTTPS API Calls)
             ↓
    Node.js Backend + Supabase DB
             ↓
  (Stellar SDK & Smart Contract Layer)
             ↓
      Stellar Blockchain Network (Testnet)
```

## Project Structure

```
stellar-scholar-platform/
├── frontend/                    # React UI Layer
├── backend/                     # Node.js API Layer
├── smart-contracts/             # JavaScript Contract Stubs
└── docs/                        # Documentation
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Freighter Wallet (for testing)
- Stellar Testnet Account

### Environment Variables

#### Frontend (.env.local)

```
VITE_API_BASE_URL=http://localhost:3001/api
VITE_STELLAR_NETWORK=testnet
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### Backend (.env)

```
PORT=3001
NODE_ENV=development
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_key
STELLAR_NETWORK=testnet
STELLAR_SECRET_KEY=your_stellar_secret_key
JWT_SECRET=your_jwt_secret
```

### Installation & Setup

1. **Frontend Setup**

```bash
cd frontend
npm install
npm run dev
```

2. **Backend Setup**

```bash
cd backend
npm install
npm run dev
```

3. **Smart Contracts Setup**

```bash
cd smart-contracts
npm install
npm run deploy
```

## Core Features

### 1. User Onboarding Flow

- Institutional email verification
- Freighter wallet connection
- Admin verification process
- Role-based access control

### 2. Learn2Earn System

- Interactive quiz completion
- Instant USDC rewards (0.5 USDC per quiz)
- Progress tracking and achievements
- Real-time transaction confirmation

### 3. Scholarship Pool Management

- Pool creation and funding
- Transparent contribution tracking
- Automated distribution system
- Graduate pay-it-forward cycle

### 4. Admin Dashboard

- User verification and management
- Pool oversight and approval
- Platform analytics and reporting
- Transaction audit trails

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-wallet` - Wallet verification
- `GET /api/auth/profile` - Get user profile

### Quiz Endpoints

- `GET /api/quizzes` - List available quizzes
- `POST /api/quizzes/:id/submit` - Submit quiz answers
- `GET /api/quizzes/attempts` - Get user quiz history

### Pool Endpoints

- `GET /api/pools` - List scholarship pools
- `POST /api/pools` - Create new pool
- `POST /api/pools/:id/contribute` - Contribute to pool
- `GET /api/pools/:id/transactions` - Get pool transaction history

### Admin Endpoints

- `GET /api/admin/users` - List users for verification
- `PUT /api/admin/users/:id/verify` - Verify user
- `GET /api/admin/stats` - Platform statistics

## Smart Contract Interface

### Pool Contract

```javascript
// Deposit funds to pool
await poolContract.deposit(poolId, amount, contributorWallet);

// Withdraw funds from pool
await poolContract.withdraw(poolId, amount, recipientWallet);

// Get pool balance
const balance = await poolContract.getBalance(poolId);
```

### Reward Contract

```javascript
// Distribute quiz reward
await rewardContract.distributeReward(studentWallet, amount, quizId);

// Get reward history
const history = await rewardContract.getRewardHistory(studentWallet);
```

## Security Considerations

### Wallet-based Authentication

- All transactions signed locally via Freighter
- Private keys never leave user's browser
- Multi-signature validation for admin actions

### Database Security

- Supabase Row-Level Security (RLS) policies
- JWT token validation on all API calls
- Encrypted sensitive data storage

### Smart Contract Security

- Input validation on all contract calls
- Balance checks before transactions
- Event logging for audit trails

## Development Guidelines

### Code Standards

- ESLint configuration for consistent code style
- Prettier for code formatting
- JSDoc comments for all functions
- Error handling on all async operations

### Testing Strategy

- Unit tests for utility functions
- Integration tests for API endpoints
- End-to-end tests for user flows
- Smart contract testing on Stellar Testnet

### Deployment Process

1. Test on local development environment
2. Deploy to Stellar Testnet for integration testing
3. Run full test suite
4. Deploy to production (Stellar Mainnet)

## Troubleshooting

### Common Issues

**Wallet Connection Failed**

- Ensure Freighter wallet is installed and unlocked
- Check network configuration (Testnet vs Mainnet)
- Verify wallet has sufficient XLM for transaction fees

**API Connection Issues**

- Check backend server is running on correct port
- Verify environment variables are set correctly
- Check CORS configuration for cross-origin requests

**Transaction Failures**

- Ensure sufficient balance for transaction + fees
- Check Stellar network status
- Verify contract addresses are correct

### Support

For technical support or questions:

- Check the troubleshooting section above
- Review API documentation for correct usage
- Test with demo accounts and sample data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with proper tests
4. Submit a pull request with detailed description

## License

This project is licensed under the MIT License - see the LICENSE file for details.
