use soroban_sdk::{contract, contractimpl, Address, Env, Symbol, Vec, Map, token};

#[contract]
pub struct RewardDistributor;

#[derive(Clone)]
pub struct RewardPool {
    pub id: Symbol,
    pub name: Symbol,
    pub total_allocated: i128,
    pub total_distributed: i128,
    pub reward_per_unit: i128, // OMN per data unit
    pub is_active: bool,
}

#[derive(Clone)]
pub struct RewardClaim {
    pub id: Symbol,
    pub hotspot_id: Symbol,
    pub claimant: Address,
    pub amount: i128,
    pub data_units: i128,
    pub timestamp: u64,
    pub claimed: bool,
}

#[contractimpl]
impl RewardDistributor {
    /// Initialize reward distributor
    pub fn initialize(env: Env, admin: Address, omni_token: Address) {
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "admin"), &admin);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "omni_token"), &omni_token);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "pool_count"), &0u32);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "claim_count"), &0u32);
    }

    /// Create a new reward pool
    pub fn create_reward_pool(
        env: Env,
        name: Symbol,
        total_allocated: i128,
        reward_per_unit: i128,
    ) -> Symbol {
        // Verify admin authorization
        let admin: Address = env.storage()
            .instance()
            .get(&Symbol::new(&env, "admin"))
            .unwrap();
        admin.require_auth();

        let pool_id = Symbol::new(&env, &format!("POOL_{}", 
            env.storage()
                .instance()
                .get::<_, u32>(&Symbol::new(&env, "pool_count"))
                .unwrap_or(0)
        ));

        let pool = RewardPool {
            id: pool_id.clone(),
            name,
            total_allocated,
            total_distributed: 0,
            reward_per_unit,
            is_active: true,
        };

        env.storage()
            .instance()
            .set(&pool_id, &pool);

        // Increment pool count
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "pool_count"))
            .unwrap_or(0) + 1;
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "pool_count"), &count);

        pool_id
    }

    /// Calculate and create reward claim for hotspot
    pub fn create_reward_claim(
        env: Env,
        hotspot_id: Symbol,
        data_units: i128,
        pool_id: Symbol,
    ) -> Symbol {
        let pool: RewardPool = env.storage()
            .instance()
            .get(&pool_id)
            .unwrap_or_else(|| panic!("Reward pool not found"));

        if !pool.is_active {
            panic!("Reward pool is not active");
        }

        let claim_id = Symbol::new(&env, &format!("CLAIM_{}", 
            env.storage()
                .instance()
                .get::<_, u32>(&Symbol::new(&env, "claim_count"))
                .unwrap_or(0)
        ));

        let amount = data_units.checked_mul(pool.reward_per_unit)
            .unwrap_or_else(|| panic!("Reward calculation overflow"));

        let claim = RewardClaim {
            id: claim_id.clone(),
            hotspot_id: hotspot_id.clone(),
            claimant: Address::generate(&env), // This should be the hotspot owner
            amount,
            data_units,
            timestamp: env.ledger().timestamp(),
            claimed: false,
        };

        env.storage()
            .instance()
            .set(&claim_id, &claim);

        // Update pool distributed amount
        let mut updated_pool = pool;
        updated_pool.total_distributed += amount;
        env.storage()
            .instance()
            .set(&pool_id, &updated_pool);

        // Increment claim count
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "claim_count"))
            .unwrap_or(0) + 1;
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "claim_count"), &count);

        claim_id
    }

    /// Claim rewards
    pub fn claim_rewards(env: Env, claim_id: Symbol) {
        let mut claim: RewardClaim = env.storage()
            .instance()
            .get(&claim_id)
            .unwrap_or_else(|| panic!("Claim not found"));

        if claim.claimed {
            panic!("Rewards already claimed");
        }

        claim.claimant.require_auth();

        // Transfer OMN tokens
        let omni_token: Address = env.storage()
            .instance()
            .get(&Symbol::new(&env, "omni_token"))
            .unwrap();
        
        let token_client = token::Client::new(&env, &omni_token);
        token_client.transfer(
            &env.current_contract_address(),
            &claim.claimant,
            &claim.amount
        );

        // Mark as claimed
        claim.claimed = true;
        env.storage()
            .instance()
            .set(&claim_id, &claim);
    }

    /// Get reward pool information
    pub fn get_reward_pool(env: Env, pool_id: Symbol) -> RewardPool {
        env.storage()
            .instance()
            .get(&pool_id)
            .unwrap_or_else(|| panic!("Reward pool not found"))
    }

    /// Get claim information
    pub fn get_reward_claim(env: Env, claim_id: Symbol) -> RewardClaim {
        env.storage()
            .instance()
            .get(&claim_id)
            .unwrap_or_else(|| panic!("Claim not found"))
    }

    /// Get all claims for a hotspot
    pub fn get_hotspot_claims(env: Env, hotspot_id: Symbol) -> Vec<Symbol> {
        let mut claims = Vec::new(&env);
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "claim_count"))
            .unwrap_or(0);

        for i in 0..count {
            let claim_id = Symbol::new(&env, &format!("CLAIM_{}", i));
            if let Some(claim) = env.storage().instance().get::<_, RewardClaim>(&claim_id) {
                if claim.hotspot_id == hotspot_id {
                    claims.push_back(claim_id);
                }
            }
        }

        claims
    }

    /// Get all active reward pools
    pub fn get_active_pools(env: Env) -> Vec<Symbol> {
        let mut active_pools = Vec::new(&env);
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "pool_count"))
            .unwrap_or(0);

        for i in 0..count {
            let pool_id = Symbol::new(&env, &format!("POOL_{}", i));
            if let Some(pool) = env.storage().instance().get::<_, RewardPool>(&pool_id) {
                if pool.is_active {
                    active_pools.push_back(pool_id);
                }
            }
        }

        active_pools
    }
}
