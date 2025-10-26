# Soroban Smart Contracts Implementation Plan

## StellarScholar Learn2Earn Platform

### Overview

Convert existing JavaScript contract stubs to production-ready Rust/Soroban smart contracts for scholarship pool management and quiz reward distribution on Stellar blockchain.

---

## Project Architecture

### 1. Contract Structure

```
smart-contracts/
├── pool-contract/          # Scholarship Pool Management
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs
│       ├── pool.rs         # Pool creation & management
│       ├── storage.rs      # Persistent storage
│       └── events.rs       # Event emissions
│
├── reward-contract/        # Quiz Reward Distribution
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs
│       ├── reward.rs       # Reward distribution logic
│       ├── validation.rs   # Eligibility checks
│       └── events.rs       # Event emissions
│
└── shared/                 # Common utilities
    ├── Cargo.toml
    └── src/
        ├── lib.rs
        ├── types.rs        # Shared data types
        └── errors.rs       # Common errors
```

---

## Phase 1: Project Initialization

### Step 1.1: Initialize Pool Contract

```bash
cd smart-contracts
stellar contract init pool-contract --name pool-contract
```

**Expected Output:**

- `pool-contract/` directory with:
  - Cargo.toml
  - src/lib.rs (hello-world template)
  - .gitignore

### Step 1.2: Initialize Reward Contract

```bash
stellar contract init reward-contract --name reward-contract
```

### Step 1.3: Create Shared Library

```bash
cargo new --lib shared
```

---

## Phase 2: Pool Contract Implementation

### Features to Implement

#### 2.1 Pool Creation

**Function:** `create_pool`

- **Parameters:**
  - `pool_id: BytesN<32>` - Unique pool identifier
  - `creator: Address` - Pool creator's wallet address
  - `target_amount: i128` - Target funding amount in stroops
  - `metadata: Map<Symbol, String>` - Pool metadata (title, description, etc.)
- **Storage:**
  - Pool info: ID, creator, target, current balance, created timestamp
  - Pool metadata: Title, description, purpose, beneficiaries
  - Contributors list: Address -> Amount mapping
- **Events:**
  - `PoolCreated(pool_id, creator, target_amount)`

#### 2.2 Deposit to Pool

**Function:** `deposit`

- **Parameters:**
  - `pool_id: BytesN<32>`
  - `contributor: Address`
  - `amount: i128` - Amount in USDC stroops
- **Logic:**
  - Validate pool exists
  - Transfer USDC from contributor
  - Update pool balance
  - Record contributor donation
- **Events:**
  - `DepositMade(pool_id, contributor, amount, new_balance)`

#### 2.3 Withdraw from Pool (Admin Only)

**Function:** `withdraw`

- **Parameters:**
  - `pool_id: BytesN<32>`
  - `admin: Address`
  - `amount: i128`
  - `recipient: Address`
- **Authorization:**
  - Require admin signature (backend-verified admin role)
- **Events:**
  - `WithdrawalMade(pool_id, amount, recipient)`

#### 2.4 Query Pool Balance

**Function:** `get_balance`

- **Parameters:**
  - `pool_id: BytesN<32>`
- **Returns:** `i128` - Current pool balance

#### 2.5 Get Pool Info

**Function:** `get_pool_info`

- **Returns:** Pool struct with all metadata

#### 2.6 Get Contributors

**Function:** `get_contributors`

- **Returns:** `Map<Address, i128>` - All contributors and amounts

---

## Phase 3: Reward Contract Implementation

### Features to Implement

#### 3.1 Distribute Quiz Reward

**Function:** `distribute_reward`

- **Parameters:**
  - `student: Address` - Student wallet receiving reward
  - `quiz_id: BytesN<32>` - Quiz identifier
  - `score: u32` - Quiz score (0-100)
  - `pool_id: BytesN<32>` - Source pool for funding
- **Validation:**
  - Score >= 70% (minimum passing score)
  - Student hasn't claimed reward for this quiz before
  - Pool has sufficient balance (0.5 USDC)
- **Logic:**
  - Check eligibility (score, previous attempts)
  - Transfer 0.5 USDC from pool to student
  - Record reward in history
  - Update pool balance
- **Events:**
  - `RewardDistributed(student, quiz_id, amount, pool_id, score)`

#### 3.2 Validate Reward Eligibility

**Function:** `validate_eligibility`

- **Parameters:**
  - `student: Address`
  - `quiz_id: BytesN<32>`
  - `score: u32`
- **Returns:** `Result<bool, Error>`
- **Checks:**
  - Score >= minimum (70%)
  - Max 1 reward per quiz per student
  - Student wallet is valid

#### 3.3 Get Reward History

**Function:** `get_reward_history`

- **Parameters:**
  - `student: Address` (optional - filter by student)
- **Returns:** `Vec<RewardRecord>` - All rewards distributed

#### 3.4 Get Student Rewards

**Function:** `get_student_rewards`

- **Parameters:**
  - `student: Address`
- **Returns:** `Vec<RewardRecord>` - Student's reward history

#### 3.5 Check Quiz Claimed

**Function:** `has_claimed_reward`

- **Parameters:**
  - `student: Address`
  - `quiz_id: BytesN<32>`
- **Returns:** `bool` - Whether student already claimed this quiz reward

---

## Phase 4: USDC Token Integration

### 4.1 Deploy USDC Asset Contract (Testnet)

```bash
# Get USDC asset ID on Stellar Testnet
stellar contract id asset --asset "USDC:ISSUER_ADDRESS" --network testnet

# Or deploy custom test USDC
stellar contract asset deploy \
  --asset "USDC:YOUR_ISSUER_ADDRESS" \
  --source-account admin \
  --network testnet
```

### 4.2 Token Transfer Integration

**In both contracts:**

```rust
use soroban_sdk::token;

// Transfer USDC
let usdc_client = token::Client::new(&env, &usdc_contract_id);
usdc_client.transfer(&from, &to, &amount);
```

---

## Phase 5: Storage Schema Design

### Pool Contract Storage Keys

```rust
// Pool Info: pool_id -> PoolInfo
enum DataKey {
    PoolInfo(BytesN<32>),
    PoolBalance(BytesN<32>),
    Contributors(BytesN<32>),  // Maps to Map<Address, i128>
    PoolCount,
}

struct PoolInfo {
    id: BytesN<32>,
    creator: Address,
    target_amount: i128,
    current_balance: i128,
    created_at: u64,
    metadata: Map<Symbol, String>,
}
```

### Reward Contract Storage Keys

```rust
enum DataKey {
    RewardHistory(BytesN<32>),     // quiz_id -> Vec<RewardRecord>
    StudentClaims(Address),         // student -> Set<BytesN<32>> (quiz_ids)
    TotalRewardsDistributed,
    RewardConfig,
}

struct RewardRecord {
    student: Address,
    quiz_id: BytesN<32>,
    amount: i128,
    score: u32,
    pool_id: BytesN<32>,
    timestamp: u64,
}

struct RewardConfig {
    default_amount: i128,      // 5_000_000 stroops (0.5 USDC)
    minimum_score: u32,        // 70
    max_rewards_per_quiz: u32, // 1
}
```

---

## Phase 6: Build and Deploy

### 6.1 Build Contracts

```bash
# Build Pool Contract
cd pool-contract
stellar contract build --optimize

# Build Reward Contract
cd ../reward-contract
stellar contract build --optimize
```

**Output:** Optimized WASM files in `target/wasm32-unknown-unknown/release/`

### 6.2 Deploy to Testnet

```bash
# Generate admin key if not exists
stellar keys generate admin

# Fund admin account on testnet
stellar keys fund admin --network testnet

# Deploy Pool Contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/pool_contract.wasm \
  --source-account admin \
  --network testnet \
  --alias pool-contract

# Deploy Reward Contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/reward_contract.wasm \
  --source-account admin \
  --network testnet \
  --alias reward-contract
```

### 6.3 Initialize Contracts

```bash
# Initialize Pool Contract (if needed)
stellar contract invoke \
  --id pool-contract \
  --source-account admin \
  --network testnet \
  -- initialize --admin ADMIN_ADDRESS

# Initialize Reward Contract with USDC address
stellar contract invoke \
  --id reward-contract \
  --source-account admin \
  --network testnet \
  -- initialize \
    --usdc-contract USDC_CONTRACT_ID \
    --default-amount 5000000 \
    --min-score 70
```

---

## Phase 7: Testing Strategy

### 7.1 Unit Tests (Rust)

**In each contract's `src/lib.rs`:**

```rust
#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, AuthorizedFunction};

    #[test]
    fn test_create_pool() {
        // Test pool creation
    }

    #[test]
    fn test_deposit_to_pool() {
        // Test deposits
    }

    #[test]
    fn test_reward_distribution() {
        // Test quiz rewards
    }
}
```

**Run tests:**

```bash
cd pool-contract
cargo test

cd ../reward-contract
cargo test
```

### 7.2 Integration Tests

```bash
# Create test scripts in smart-contracts/scripts/
stellar contract invoke \
  --id pool-contract \
  --source-account admin \
  --network testnet \
  -- create_pool \
    --pool-id $(echo -n "test-pool-1" | base64) \
    --creator ADMIN_ADDRESS \
    --target-amount 1000000000 \
    --metadata '{"title":"Test Scholarship","description":"Test pool"}'
```

### 7.3 End-to-End Testing

1. Create pool via backend API → triggers pool contract
2. Submit quiz via frontend → backend validates → reward contract distributes
3. Query balances → verify USDC transfers
4. Check transaction history on Stellar Explorer

---

## Phase 8: Frontend/Backend Integration

### 8.1 Update Backend Contract Service

**File:** `backend/services/contractService.js`

```javascript
import { Contract, SorobanRpc } from "@stellar/stellar-sdk";

class ContractService {
  constructor() {
    this.server = new SorobanRpc.Server(process.env.STELLAR_RPC_URL);
    this.poolContractId = process.env.POOL_CONTRACT_ID;
    this.rewardContractId = process.env.REWARD_CONTRACT_ID;
  }

  async createPool(poolId, creator, targetAmount, metadata) {
    const contract = new Contract(this.poolContractId);
    // Build and submit transaction
  }

  async distributeReward(studentWallet, quizId, score, poolId) {
    const contract = new Contract(this.rewardContractId);
    // Build and submit transaction
  }
}
```

### 8.2 Environment Variables

**Add to `.env`:**

```env
POOL_CONTRACT_ID=CXXXXXXXXXXXXXXXXXXXXX
REWARD_CONTRACT_ID=CYYYYYYYYYYYYYYYYYYY
USDC_CONTRACT_ID=CZZZZZZZZZZZZZZZZZZZZ
STELLAR_RPC_URL=https://soroban-testnet.stellar.org
STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
```

### 8.3 Frontend Integration

**Update:** `frontend/src/services/stellarService.js`

```javascript
import * as StellarSdk from '@stellar/stellar-sdk';

export const createPool = async (poolData, signerWallet) => {
  const contract = new StellarSdk.Contract(poolContractId);
  const tx = new StellarSdk.TransactionBuilder(account, {...})
    .addOperation(contract.call('create_pool', ...args))
    .build();

  const signedTx = await freighter.signTransaction(tx);
  return await server.sendTransaction(signedTx);
};
```

---

## Phase 9: Security Considerations

### 9.1 Authorization

- All pool withdrawals require admin signature
- Reward distribution validates quiz completion via backend
- USDC transfers use Soroban token contract's built-in auth

### 9.2 Validation

- Score validation (0-100 range, >= 70% minimum)
- Balance checks before transfers
- Duplicate reward prevention (one per quiz)
- Pool existence validation

### 9.3 Error Handling

```rust
#[derive(Debug, Copy, Clone, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    PoolNotFound = 1,
    InsufficientBalance = 2,
    ScoreTooLow = 3,
    AlreadyClaimed = 4,
    Unauthorized = 5,
    InvalidAmount = 6,
}
```

---

## Phase 10: Monitoring & Maintenance

### 10.1 Event Monitoring

```bash
# Watch contract events
stellar events \
  --id pool-contract \
  --network testnet \
  --type contract
```

### 10.2 Contract Upgrades

- Contracts are immutable after deployment
- For upgrades, deploy new version and migrate data
- Keep contract IDs in environment variables for easy switching

### 10.3 Cost Estimation

```bash
# Estimate transaction costs
stellar contract invoke \
  --id reward-contract \
  --source-account admin \
  --network testnet \
  --cost \
  -- distribute_reward --student STUDENT_ADDR --quiz-id QUIZ_ID --score 85
```

---

## Success Criteria

✅ **Pool Contract:**

- Create scholarship pools with metadata
- Accept USDC contributions
- Track all contributors
- Admin-controlled withdrawals
- Query pool balances and info

✅ **Reward Contract:**

- Distribute 0.5 USDC quiz rewards
- Validate 70% minimum score
- Prevent duplicate claims
- Track reward history
- Support multiple pools

✅ **Integration:**

- Backend creates pools via contract
- Quiz completion triggers reward distribution
- Frontend displays pool balances
- Transaction history visible on Stellar Explorer

✅ **Testing:**

- Unit tests pass for all functions
- Integration tests validate flow
- End-to-end testing with Freighter wallet

---

## Next Steps

1. **Initialize Projects** (Phase 1)
   - Run `stellar contract init` for both contracts
2. **Implement Pool Contract** (Phase 2)
   - Start with core pool creation and deposit functions
3. **Implement Reward Contract** (Phase 3)
   - Focus on reward distribution and validation
4. **USDC Integration** (Phase 4)
   - Deploy test USDC or use testnet USDC
5. **Build & Deploy** (Phase 6)
   - Deploy to Stellar Testnet
6. **Integration** (Phase 8)
   - Update backend and frontend services
7. **Testing** (Phase 7, 9)
   - Comprehensive testing and security validation

---

## Resources

- **Stellar Docs:** https://developers.stellar.org/docs/build/smart-contracts
- **Soroban Rust SDK:** https://docs.rs/soroban-sdk/latest/soroban_sdk/
- **Example Contracts:** https://github.com/stellar/soroban-examples
- **Testnet Explorer:** https://stellar.expert/explorer/testnet
- **RPC Endpoint:** https://soroban-testnet.stellar.org

---

**Ready to implement? Let's start with Phase 1!** 🚀
