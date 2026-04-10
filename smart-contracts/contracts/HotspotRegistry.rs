use soroban_sdk::{contract, contractimpl, Address, Env, Symbol, Vec, Map};

#[contract]
pub struct HotspotRegistry;

#[derive(Clone)]
pub struct Hotspot {
    pub id: Symbol,
    pub owner: Address,
    pub location: Symbol, // Encoded location data
    pub status: Symbol,   // active, inactive, maintenance
    pub reward_rate: i128, // OMN tokens per data unit
    pub created_at: u64,
    pub last_heartbeat: u64,
}

#[contractimpl]
impl HotspotRegistry {
    /// Initialize the hotspot registry
    pub fn initialize(env: Env, admin: Address) {
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "admin"), &admin);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "hotspot_count"), &0u32);
    }

    /// Register a new hotspot
    pub fn register_hotspot(
        env: Env,
        owner: Address,
        location: Symbol,
        reward_rate: i128,
    ) -> Symbol {
        // Verify caller authorization
        owner.require_auth();

        let hotspot_id = Symbol::new(&env, &format!("HS_{}", 
            env.storage()
                .instance()
                .get::<_, u32>(&Symbol::new(&env, "hotspot_count"))
                .unwrap_or(0)
        ));

        let hotspot = Hotspot {
            id: hotspot_id.clone(),
            owner: owner.clone(),
            location,
            status: Symbol::new(&env, "active"),
            reward_rate,
            created_at: env.ledger().timestamp(),
            last_heartbeat: env.ledger().timestamp(),
        };

        // Store hotspot data
        env.storage()
            .instance()
            .set(&hotspot_id, &hotspot);

        // Update owner's hotspots list
        let mut owner_hotspots: Vec<Symbol> = env.storage()
            .instance()
            .get(&owner)
            .unwrap_or(Vec::new(&env));
        owner_hotspots.push_back(hotspot_id.clone());
        env.storage()
            .instance()
            .set(&owner, &owner_hotspots);

        // Increment hotspot count
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "hotspot_count"))
            .unwrap_or(0) + 1;
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "hotspot_count"), &count);

        hotspot_id
    }

    /// Update hotspot status
    pub fn update_status(env: Env, hotspot_id: Symbol, new_status: Symbol) {
        let mut hotspot: Hotspot = env.storage()
            .instance()
            .get(&hotspot_id)
            .unwrap_or_else(|| panic!("Hotspot not found"));

        hotspot.owner.require_auth();
        hotspot.status = new_status;
        hotspot.last_heartbeat = env.ledger().timestamp();

        env.storage()
            .instance()
            .set(&hotspot_id, &hotspot);
    }

    /// Update hotspot heartbeat
    pub fn heartbeat(env: Env, hotspot_id: Symbol) {
        let mut hotspot: Hotspot = env.storage()
            .instance()
            .get(&hotspot_id)
            .unwrap_or_else(|| panic!("Hotspot not found"));

        hotspot.owner.require_auth();
        hotspot.last_heartbeat = env.ledger().timestamp();

        env.storage()
            .instance()
            .set(&hotspot_id, &hotspot);
    }

    /// Get hotspot information
    pub fn get_hotspot(env: Env, hotspot_id: Symbol) -> Hotspot {
        env.storage()
            .instance()
            .get(&hotspot_id)
            .unwrap_or_else(|| panic!("Hotspot not found"))
    }

    /// Get all hotspots for an owner
    pub fn get_owner_hotspots(env: Env, owner: Address) -> Vec<Symbol> {
        env.storage()
            .instance()
            .get(&owner)
            .unwrap_or(Vec::new(&env))
    }

    /// Get all active hotspots
    pub fn get_active_hotspots(env: Env) -> Vec<Symbol> {
        let mut active_hotspots = Vec::new(&env);
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "hotspot_count"))
            .unwrap_or(0);

        for i in 0..count {
            let hotspot_id = Symbol::new(&env, &format!("HS_{}", i));
            if let Some(hotspot) = env.storage().instance().get::<_, Hotspot>(&hotspot_id) {
                if hotspot_status == Symbol::new(&env, "active") {
                    active_hotspots.push_back(hotspot_id);
                }
            }
        }

        active_hotspots
    }
}
