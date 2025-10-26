# 🚀 Blockchain Integration - Quick Setup Guide

## ✅ What's Already Done

1. **Soroban Service** - `/frontend/src/services/sorobanService.js`

   - `createScholarshipPool()` - Creates pool on blockchain
   - `depositToPool()` - Deposits USDC to pool
   - `getPoolInfo()` - Reads pool data from blockchain

2. **Smart Contracts Configured** - `/frontend/.env`

   ```
   VITE_POOL_CONTRACT_ID=CANGCYAX4464RPYOGIDGV6V7YAMYSJNIR7P2ADS2WZLRC74IFIWKISDU
   VITE_REWARD_CONTRACT_ID=CDFILCJXICCF6R7CFETV4AREXAE434AALFD265T7FQFJVVE76FJEXUD7
   VITE_USDC_CONTRACT_ID=CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA
   ```

3. **UI Integration Complete**
   - `CreatePoolModal.jsx` - Creates pool on blockchain THEN saves to DB
   - `ContributeModal.jsx` - Contributes via blockchain THEN records in DB
   - Error handling with fallback to database-only mode

## 🔧 Required Steps to Make It Work

### Step 1: Run Database Migration

```bash
cd backend

# Start your PostgreSQL database first!

# Then run migration to add blockchain_pool_id column
node -e "
const postgres = require('postgres');
const fs = require('fs');

async function runMigration() {
  const sql = postgres(process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/stellar_scholar');

  try {
    const migration = fs.readFileSync('./database/migrations/008_add_blockchain_pool_id.sql', 'utf8');
    await sql.unsafe(migration);
    console.log('✅ Added blockchain_pool_id column');
    await sql.end();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    await sql.end();
  }
}

runMigration();
"
```

### Step 2: Install Freighter Wallet

1. Install Freighter browser extension:

   - Chrome: https://chrome.google.com/webstore/detail/freighter/bcacfldlkkdogcmkkibnjlakofdplcbk
   - Firefox: https://addons.mozilla.org/en-US/firefox/addon/freighter/

2. Create/Import wallet
3. Switch to **TESTNET** network in Freighter

### Step 3: Fund Your Testnet Account

```bash
# Get testnet XLM for gas fees
https://laboratory.stellar.org/#account-creator?network=test

# Or use Freighter's built-in funding option
```

### Step 4: Test the Flow

#### A. Create Pool (Admin/Contributor)

1. Login as contributor
2. Connect Freighter wallet
3. Click "Create New Pool"
4. Fill form:
   - Name: "Test Scholarship Pool"
   - Description: "Testing blockchain integration"
   - Target Amount: 1000
5. Submit → Freighter popup → Approve transaction
6. Pool created on blockchain + saved to DB with `blockchain_pool_id`

#### B. Contribute to Pool

1. Login as any user
2. Connect Freighter wallet
3. Go to Pools page
4. Click "Contribute" on a pool
5. Enter amount (e.g., 10 USDC)
6. Confirm → Freighter popup → Approve
7. Contribution recorded on blockchain + DB with `stellar_transaction_id`

#### C. Approve Application (Admin)

1. Student applies for scholarship
2. Admin reviews application
3. Admin approves with amount
4. Blockchain distribution happens
5. Funds sent to student's wallet
6. Transaction recorded in `scholarship_distributions` table

## 🎯 How It Works Now

### Pool Creation Flow

```
User clicks "Create Pool"
    ↓
Frontend: createScholarshipPool()
    ↓
Soroban: Create pool on blockchain
    ↓
Returns: blockchain_pool_id
    ↓
Backend: Save to DB with blockchain_pool_id
    ↓
Pool ready for contributions
```

### Contribution Flow

```
User clicks "Contribute"
    ↓
Frontend: depositToPool()
    ↓
Soroban: Deposit USDC to blockchain pool
    ↓
Returns: transaction_hash
    ↓
Backend: Record contribution with stellar_transaction_id
    ↓
Pool balance updated
```

### Distribution Flow

```
Admin approves application
    ↓
Backend: Check pool balance
    ↓
Soroban: Distribute funds to student wallet
    ↓
Returns: transaction_hash
    ↓
Backend: Record distribution + update balances
    ↓
Student receives funds on Stellar network
```

## 🐛 Troubleshooting

### "Pool doesn't have blockchain ID"

- **Solution**: The pool was created before blockchain integration
- **Fix**: Create a new pool (will have blockchain_pool_id)
- Or update existing pool manually in database

### "Freighter not connected"

- **Solution**: Click wallet icon in navbar
- Make sure Freighter is on TESTNET network

### "Transaction failed"

- Check you have testnet XLM for fees
- Check contract IDs are correct in `.env`
- Check Freighter network is TESTNET

### "Pool created on blockchain but DB save failed"

- Pool exists on chain but not in DB
- Check database connection
- Check migration ran successfully

## 📊 Verify Transactions

View your transactions on Stellar testnet explorer:

```
https://stellar.expert/explorer/testnet/tx/YOUR_TRANSACTION_HASH
```

## 🚀 For Hackathon Demo

1. **Pre-demo setup**:

   - Fund 2-3 testnet accounts
   - Create 1-2 pools with blockchain integration
   - Have Freighter wallet ready

2. **Live demo**:

   - Show pool creation (blockchain tx)
   - Show contribution (blockchain tx)
   - Show approval/distribution (blockchain tx)
   - Show transaction hashes on Stellar Explorer

3. **Highlights**:
   - Real blockchain transactions
   - Transparent fund tracking
   - Immutable scholarship records
   - Cross-border payments capability
