#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, token, Address, BytesN, Env, Map,
    String, Symbol, Vec,
};

/// Error codes for the Reward Contract
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    PoolNotFound = 1,
    InsufficientBalance = 2,
    ScoreTooLow = 3,
    AlreadyClaimed = 4,
    Unauthorized = 5,
    InvalidAmount = 6,
    InvalidScore = 7,
}

/// Reward configuration
#[contracttype]
#[derive(Clone)]
pub struct RewardConfig {
    pub default_amount: i128,      // 5_000_000 stroops (0.5 USDC)
    pub minimum_score: u32,         // 70
    pub max_rewards_per_quiz: u32,  // 1
}

/// Reward record structure
#[contracttype]
#[derive(Clone)]
pub struct RewardRecord {
    pub student: Address,
    pub quiz_id: BytesN<32>,
    pub amount: i128,
    pub score: u32,
    pub pool_id: BytesN<32>,
    pub timestamp: u64,
}

/// Storage keys for the contract
#[contracttype]
pub enum DataKey {
    RewardConfig,
    StudentClaims(Address),           // student -> Vec<BytesN<32>> (quiz_ids)
    RewardHistory,                    // Vec<RewardRecord>
    QuizClaims(BytesN<32>),          // quiz_id -> Vec<Address> (students who claimed)
    TotalRewardsDistributed,
    PoolContract,
    UsdcToken,
    Admin,
}

#[contract]
pub struct RewardContract;

#[contractimpl]
impl RewardContract {
    /// Initialize the contract with admin, USDC token, and pool contract
    pub fn initialize(
        env: Env,
        admin: Address,
        usdc_token: Address,
        pool_contract: Address,
        default_amount: i128,
        minimum_score: u32,
    ) {
        // Store admin address
        env.storage().instance().set(&DataKey::Admin, &admin);

        // Store USDC token contract address
        env.storage()
            .instance()
            .set(&DataKey::UsdcToken, &usdc_token);

        // Store pool contract address
        env.storage()
            .instance()
            .set(&DataKey::PoolContract, &pool_contract);

        // Initialize reward configuration
        let config = RewardConfig {
            default_amount,
            minimum_score,
            max_rewards_per_quiz: 1,
        };
        env.storage()
            .instance()
            .set(&DataKey::RewardConfig, &config);

        // Initialize total rewards distributed
        env.storage()
            .instance()
            .set(&DataKey::TotalRewardsDistributed, &0i128);

        // Initialize reward history
        let history: Vec<RewardRecord> = Vec::new(&env);
        env.storage()
            .persistent()
            .set(&DataKey::RewardHistory, &history);
    }

    /// Distribute quiz reward to a student
    pub fn distribute_reward(
        env: Env,
        student: Address,
        quiz_id: BytesN<32>,
        score: u32,
        pool_id: BytesN<32>,
    ) -> Result<(), Error> {
        // Require student authorization
        student.require_auth();

        // Get reward configuration
        let config: RewardConfig = env
            .storage()
            .instance()
            .get(&DataKey::RewardConfig)
            .unwrap();

        // Validate score
        if score > 100 {
            return Err(Error::InvalidScore);
        }

        if score < config.minimum_score {
            return Err(Error::ScoreTooLow);
        }

        // Check if student already claimed reward for this quiz
        if Self::has_claimed_reward(env.clone(), student.clone(), quiz_id.clone())? {
            return Err(Error::AlreadyClaimed);
        }

        // Get USDC token address
        let usdc_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::UsdcToken)
            .unwrap();

        // Get pool contract address
        let pool_contract: Address = env
            .storage()
            .instance()
            .get(&DataKey::PoolContract)
            .unwrap();

        // Check pool balance (we'll need to call the pool contract)
        // For now, we'll transfer from the reward contract itself
        // In production, this should withdraw from the pool contract

        let reward_amount = config.default_amount;

        // Transfer USDC from contract to student
        let token_client = token::Client::new(&env, &usdc_token);
        token_client.transfer(&env.current_contract_address(), &student, &reward_amount);

        // Record the claim
        let mut student_claims: Vec<BytesN<32>> = env
            .storage()
            .persistent()
            .get(&DataKey::StudentClaims(student.clone()))
            .unwrap_or(Vec::new(&env));
        student_claims.push_back(quiz_id.clone());
        env.storage()
            .persistent()
            .set(&DataKey::StudentClaims(student.clone()), &student_claims);

        // Record quiz claims
        let mut quiz_claims: Vec<Address> = env
            .storage()
            .persistent()
            .get(&DataKey::QuizClaims(quiz_id.clone()))
            .unwrap_or(Vec::new(&env));
        quiz_claims.push_back(student.clone());
        env.storage()
            .persistent()
            .set(&DataKey::QuizClaims(quiz_id.clone()), &quiz_claims);

        // Create reward record
        let timestamp = env.ledger().timestamp();
        let reward_record = RewardRecord {
            student: student.clone(),
            quiz_id: quiz_id.clone(),
            amount: reward_amount,
            score,
            pool_id: pool_id.clone(),
            timestamp,
        };

        // Add to reward history
        let mut history: Vec<RewardRecord> = env
            .storage()
            .persistent()
            .get(&DataKey::RewardHistory)
            .unwrap_or(Vec::new(&env));
        history.push_back(reward_record);
        env.storage()
            .persistent()
            .set(&DataKey::RewardHistory, &history);

        // Update total rewards distributed
        let total: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRewardsDistributed)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalRewardsDistributed, &(total + reward_amount));

        // Emit event
        env.events().publish(
            (Symbol::new(&env, "reward_distributed"),),
            (student, quiz_id, reward_amount, pool_id, score),
        );

        Ok(())
    }

    /// Validate if student is eligible for reward
    pub fn validate_eligibility(
        env: Env,
        student: Address,
        quiz_id: BytesN<32>,
        score: u32,
    ) -> Result<bool, Error> {
        // Get reward configuration
        let config: RewardConfig = env
            .storage()
            .instance()
            .get(&DataKey::RewardConfig)
            .unwrap();

        // Validate score
        if score > 100 {
            return Err(Error::InvalidScore);
        }

        // Check minimum score
        if score < config.minimum_score {
            return Ok(false);
        }

        // Check if already claimed
        if Self::has_claimed_reward(env, student, quiz_id)? {
            return Ok(false);
        }

        Ok(true)
    }

    /// Check if student has claimed reward for a quiz
    pub fn has_claimed_reward(
        env: Env,
        student: Address,
        quiz_id: BytesN<32>,
    ) -> Result<bool, Error> {
        let student_claims: Vec<BytesN<32>> = env
            .storage()
            .persistent()
            .get(&DataKey::StudentClaims(student))
            .unwrap_or(Vec::new(&env));

        // Check if quiz_id exists in student's claims
        for claimed_quiz in student_claims.iter() {
            if claimed_quiz == quiz_id {
                return Ok(true);
            }
        }

        Ok(false)
    }

    /// Get all reward history
    pub fn get_reward_history(env: Env) -> Vec<RewardRecord> {
        env.storage()
            .persistent()
            .get(&DataKey::RewardHistory)
            .unwrap_or(Vec::new(&env))
    }

    /// Get student's reward history
    pub fn get_student_rewards(env: Env, student: Address) -> Vec<RewardRecord> {
        let student_claims: Vec<BytesN<32>> = env
            .storage()
            .persistent()
            .get(&DataKey::StudentClaims(student.clone()))
            .unwrap_or(Vec::new(&env));

        let all_history: Vec<RewardRecord> = env
            .storage()
            .persistent()
            .get(&DataKey::RewardHistory)
            .unwrap_or(Vec::new(&env));

        let mut student_history = Vec::new(&env);

        for record in all_history.iter() {
            if record.student == student {
                student_history.push_back(record);
            }
        }

        student_history
    }

    /// Get total rewards distributed
    pub fn get_total_rewards_distributed(env: Env) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::TotalRewardsDistributed)
            .unwrap_or(0)
    }

    /// Get reward configuration
    pub fn get_config(env: Env) -> RewardConfig {
        env.storage()
            .instance()
            .get(&DataKey::RewardConfig)
            .unwrap()
    }

    /// Update reward configuration (admin only)
    pub fn update_config(
        env: Env,
        admin: Address,
        default_amount: i128,
        minimum_score: u32,
    ) -> Result<(), Error> {
        // Require admin authorization
        admin.require_auth();

        // Verify admin
        let stored_admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        if admin != stored_admin {
            return Err(Error::Unauthorized);
        }

        // Update configuration
        let config = RewardConfig {
            default_amount,
            minimum_score,
            max_rewards_per_quiz: 1,
        };
        env.storage()
            .instance()
            .set(&DataKey::RewardConfig, &config);

        // Emit event
        env.events().publish(
            (Symbol::new(&env, "config_updated"),),
            (default_amount, minimum_score),
        );

        Ok(())
    }
}

mod test;
