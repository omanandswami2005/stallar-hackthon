#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, token, Address, BytesN, Env, Map,
    String, Symbol,
};

/// Error codes for the Pool Contract
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    PoolNotFound = 1,
    InsufficientBalance = 2,
    Unauthorized = 3,
    InvalidAmount = 4,
    PoolAlreadyExists = 5,
}

/// Pool information structure
#[contracttype]
#[derive(Clone)]
pub struct PoolInfo {
    pub id: BytesN<32>,
    pub creator: Address,
    pub target_amount: i128,
    pub current_balance: i128,
    pub created_at: u64,
    pub title: String,
    pub description: String,
}

/// Storage keys for the contract
#[contracttype]
pub enum DataKey {
    PoolInfo(BytesN<32>),
    PoolBalance(BytesN<32>),
    Contributors(BytesN<32>),
    Admin,
    UsdcToken,
}

#[contract]
pub struct PoolContract;

#[contractimpl]
impl PoolContract {
    /// Initialize the contract with admin address and USDC token
    pub fn initialize(env: Env, admin: Address, usdc_token: Address) {
        // Store admin address
        env.storage().instance().set(&DataKey::Admin, &admin);
        
        // Store USDC token contract address
        env.storage()
            .instance()
            .set(&DataKey::UsdcToken, &usdc_token);
    }

    /// Create a new scholarship pool
    pub fn create_pool(
        env: Env,
        pool_id: BytesN<32>,
        creator: Address,
        target_amount: i128,
        title: String,
        description: String,
    ) -> Result<(), Error> {
        // Require creator authorization
        creator.require_auth();

        // Check if pool already exists
        if env
            .storage()
            .persistent()
            .has(&DataKey::PoolInfo(pool_id.clone()))
        {
            return Err(Error::PoolAlreadyExists);
        }

        // Validate target amount
        if target_amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        // Get current timestamp
        let created_at = env.ledger().timestamp();

        // Create pool info
        let pool_info = PoolInfo {
            id: pool_id.clone(),
            creator: creator.clone(),
            target_amount,
            current_balance: 0,
            created_at,
            title: title.clone(),
            description: description.clone(),
        };

        // Store pool info
        env.storage()
            .persistent()
            .set(&DataKey::PoolInfo(pool_id.clone()), &pool_info);

        // Initialize pool balance to 0
        env.storage()
            .persistent()
            .set(&DataKey::PoolBalance(pool_id.clone()), &0i128);

        // Initialize empty contributors map
        let contributors: Map<Address, i128> = Map::new(&env);
        env.storage()
            .persistent()
            .set(&DataKey::Contributors(pool_id.clone()), &contributors);

        // Emit event
        env.events().publish(
            (Symbol::new(&env, "pool_created"),),
            (pool_id, creator, target_amount),
        );

        Ok(())
    }

    /// Deposit USDC to a pool
    pub fn deposit(
        env: Env,
        pool_id: BytesN<32>,
        contributor: Address,
        amount: i128,
    ) -> Result<(), Error> {
        // Require contributor authorization
        contributor.require_auth();

        // Validate amount
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        // Check if pool exists
        if !env
            .storage()
            .persistent()
            .has(&DataKey::PoolInfo(pool_id.clone()))
        {
            return Err(Error::PoolNotFound);
        }

        // Get USDC token address
        let usdc_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::UsdcToken)
            .unwrap();

        // Transfer USDC from contributor to contract
        let token_client = token::Client::new(&env, &usdc_token);
        token_client.transfer(&contributor, &env.current_contract_address(), &amount);

        // Update pool balance
        let current_balance: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::PoolBalance(pool_id.clone()))
            .unwrap_or(0);
        let new_balance = current_balance + amount;
        env.storage()
            .persistent()
            .set(&DataKey::PoolBalance(pool_id.clone()), &new_balance);

        // Update pool info
        let mut pool_info: PoolInfo = env
            .storage()
            .persistent()
            .get(&DataKey::PoolInfo(pool_id.clone()))
            .unwrap();
        pool_info.current_balance = new_balance;
        env.storage()
            .persistent()
            .set(&DataKey::PoolInfo(pool_id.clone()), &pool_info);

        // Update contributors
        let mut contributors: Map<Address, i128> = env
            .storage()
            .persistent()
            .get(&DataKey::Contributors(pool_id.clone()))
            .unwrap_or(Map::new(&env));
        
        let contributor_total = contributors.get(contributor.clone()).unwrap_or(0) + amount;
        contributors.set(contributor.clone(), contributor_total);
        
        env.storage()
            .persistent()
            .set(&DataKey::Contributors(pool_id.clone()), &contributors);

        // Emit event
        env.events().publish(
            (Symbol::new(&env, "deposit_made"),),
            (pool_id, contributor, amount, new_balance),
        );

        Ok(())
    }

    /// Withdraw USDC from a pool (admin only)
    pub fn withdraw(
        env: Env,
        pool_id: BytesN<32>,
        admin: Address,
        amount: i128,
        recipient: Address,
    ) -> Result<(), Error> {
        // Require admin authorization
        admin.require_auth();

        // Verify admin
        let stored_admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        if admin != stored_admin {
            return Err(Error::Unauthorized);
        }

        // Validate amount
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        // Check if pool exists
        if !env
            .storage()
            .persistent()
            .has(&DataKey::PoolInfo(pool_id.clone()))
        {
            return Err(Error::PoolNotFound);
        }

        // Check pool balance
        let current_balance: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::PoolBalance(pool_id.clone()))
            .unwrap_or(0);

        if current_balance < amount {
            return Err(Error::InsufficientBalance);
        }

        // Get USDC token address
        let usdc_token: Address = env
            .storage()
            .instance()
            .get(&DataKey::UsdcToken)
            .unwrap();

        // Transfer USDC from contract to recipient
        let token_client = token::Client::new(&env, &usdc_token);
        token_client.transfer(&env.current_contract_address(), &recipient, &amount);

        // Update pool balance
        let new_balance = current_balance - amount;
        env.storage()
            .persistent()
            .set(&DataKey::PoolBalance(pool_id.clone()), &new_balance);

        // Update pool info
        let mut pool_info: PoolInfo = env
            .storage()
            .persistent()
            .get(&DataKey::PoolInfo(pool_id.clone()))
            .unwrap();
        pool_info.current_balance = new_balance;
        env.storage()
            .persistent()
            .set(&DataKey::PoolInfo(pool_id.clone()), &pool_info);

        // Emit event
        env.events().publish(
            (Symbol::new(&env, "withdrawal_made"),),
            (pool_id, amount, recipient),
        );

        Ok(())
    }

    /// Get pool balance
    pub fn get_balance(env: Env, pool_id: BytesN<32>) -> Result<i128, Error> {
        if !env
            .storage()
            .persistent()
            .has(&DataKey::PoolInfo(pool_id.clone()))
        {
            return Err(Error::PoolNotFound);
        }

        let balance: i128 = env
            .storage()
            .persistent()
            .get(&DataKey::PoolBalance(pool_id))
            .unwrap_or(0);

        Ok(balance)
    }

    /// Get pool information
    pub fn get_pool_info(env: Env, pool_id: BytesN<32>) -> Result<PoolInfo, Error> {
        let pool_info: Option<PoolInfo> = env
            .storage()
            .persistent()
            .get(&DataKey::PoolInfo(pool_id));

        match pool_info {
            Some(info) => Ok(info),
            None => Err(Error::PoolNotFound),
        }
    }

    /// Get all contributors for a pool
    pub fn get_contributors(env: Env, pool_id: BytesN<32>) -> Result<Map<Address, i128>, Error> {
        if !env
            .storage()
            .persistent()
            .has(&DataKey::PoolInfo(pool_id.clone()))
        {
            return Err(Error::PoolNotFound);
        }

        let contributors: Map<Address, i128> = env
            .storage()
            .persistent()
            .get(&DataKey::Contributors(pool_id))
            .unwrap_or(Map::new(&env));

        Ok(contributors)
    }
}

mod test;
