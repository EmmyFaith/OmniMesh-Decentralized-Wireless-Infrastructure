use soroban_sdk::{contract, contractimpl, Address, Env, Symbol, Vec, Map};

#[contract]
pub struct NetworkManager;

#[derive(Clone)]
pub struct NetworkStats {
    pub total_hotspots: u32,
    pub active_hotspots: u32,
    pub total_devices: u32,
    pub total_data_transferred: i128,
    pub last_updated: u64,
}

#[derive(Clone)]
pub struct Device {
    pub id: Symbol,
    pub owner: Address,
    pub device_type: Symbol,
    pub hotspot_id: Symbol,
    pub last_active: u64,
    pub data_usage: i128,
    pub is_active: bool,
}

#[derive(Clone)]
pub struct DataTransfer {
    pub id: Symbol,
    pub device_id: Symbol,
    pub hotspot_id: Symbol,
    pub data_amount: i128,
    pub timestamp: u64,
    pub verified: bool,
}

#[contractimpl]
impl NetworkManager {
    /// Initialize network manager
    pub fn initialize(env: Env, admin: Address) {
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "admin"), &admin);
        
        let initial_stats = NetworkStats {
            total_hotspots: 0,
            active_hotspots: 0,
            total_devices: 0,
            total_data_transferred: 0,
            last_updated: env.ledger().timestamp(),
        };

        env.storage()
            .instance()
            .set(&Symbol::new(&env, "network_stats"), &initial_stats);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "device_count"), &0u32);
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "transfer_count"), &0u32);
    }

    /// Register a new device
    pub fn register_device(
        env: Env,
        owner: Address,
        device_type: Symbol,
        hotspot_id: Symbol,
    ) -> Symbol {
        owner.require_auth();

        let device_id = Symbol::new(&env, &format!("DEV_{}", 
            env.storage()
                .instance()
                .get::<_, u32>(&Symbol::new(&env, "device_count"))
                .unwrap_or(0)
        ));

        let device = Device {
            id: device_id.clone(),
            owner: owner.clone(),
            device_type,
            hotspot_id: hotspot_id.clone(),
            last_active: env.ledger().timestamp(),
            data_usage: 0,
            is_active: true,
        };

        // Store device
        env.storage()
            .instance()
            .set(&device_id, &device);

        // Update owner's devices list
        let mut owner_devices: Vec<Symbol> = env.storage()
            .instance()
            .get(&owner)
            .unwrap_or(Vec::new(&env));
        owner_devices.push_back(device_id.clone());
        env.storage()
            .instance()
            .set(&owner, &owner_devices);

        // Update network stats
        Self::increment_device_count(&env);

        device_id
    }

    /// Record data transfer
    pub fn record_data_transfer(
        env: Env,
        device_id: Symbol,
        hotspot_id: Symbol,
        data_amount: i128,
    ) -> Symbol {
        let transfer_id = Symbol::new(&env, &format!("TX_{}", 
            env.storage()
                .instance()
                .get::<_, u32>(&Symbol::new(&env, "transfer_count"))
                .unwrap_or(0)
        ));

        let transfer = DataTransfer {
            id: transfer_id.clone(),
            device_id: device_id.clone(),
            hotspot_id: hotspot_id.clone(),
            data_amount,
            timestamp: env.ledger().timestamp(),
            verified: false,
        };

        // Store transfer
        env.storage()
            .instance()
            .set(&transfer_id, &transfer);

        // Update device data usage
        let mut device: Device = env.storage()
            .instance()
            .get(&device_id)
            .unwrap_or_else(|| panic!("Device not found"));
        device.data_usage += data_amount;
        device.last_active = env.ledger().timestamp();
        env.storage()
            .instance()
            .set(&device_id, &device);

        // Update network stats
        Self::increment_data_transferred(&env, data_amount);

        transfer_id
    }

    /// Verify data transfer (admin only)
    pub fn verify_transfer(env: Env, transfer_id: Symbol) {
        let admin: Address = env.storage()
            .instance()
            .get(&Symbol::new(&env, "admin"))
            .unwrap();
        admin.require_auth();

        let mut transfer: DataTransfer = env.storage()
            .instance()
            .get(&transfer_id)
            .unwrap_or_else(|| panic!("Transfer not found"));
        
        transfer.verified = true;
        env.storage()
            .instance()
            .set(&transfer_id, &transfer);
    }

    /// Update device status
    pub fn update_device_status(env: Env, device_id: Symbol, is_active: bool) {
        let mut device: Device = env.storage()
            .instance()
            .get(&device_id)
            .unwrap_or_else(|| panic!("Device not found"));

        device.owner.require_auth();
        device.is_active = is_active;
        device.last_active = env.ledger().timestamp();

        env.storage()
            .instance()
            .set(&device_id, &device);
    }

    /// Get network statistics
    pub fn get_network_stats(env: Env) -> NetworkStats {
        env.storage()
            .instance()
            .get(&Symbol::new(&env, "network_stats"))
            .unwrap_or_else(|| panic!("Network stats not found"))
    }

    /// Get device information
    pub fn get_device(env: Env, device_id: Symbol) -> Device {
        env.storage()
            .instance()
            .get(&device_id)
            .unwrap_or_else(|| panic!("Device not found"))
    }

    /// Get all devices for an owner
    pub fn get_owner_devices(env: Env, owner: Address) -> Vec<Symbol> {
        env.storage()
            .instance()
            .get(&owner)
            .unwrap_or(Vec::new(&env))
    }

    /// Get data transfer information
    pub fn get_data_transfer(env: Env, transfer_id: Symbol) -> DataTransfer {
        env.storage()
            .instance()
            .get(&transfer_id)
            .unwrap_or_else(|| panic!("Transfer not found"))
    }

    /// Get transfers for a device
    pub fn get_device_transfers(env: Env, device_id: Symbol) -> Vec<Symbol> {
        let mut transfers = Vec::new(&env);
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "transfer_count"))
            .unwrap_or(0);

        for i in 0..count {
            let transfer_id = Symbol::new(&env, &format!("TX_{}", i));
            if let Some(transfer) = env.storage().instance().get::<_, DataTransfer>(&transfer_id) {
                if transfer.device_id == device_id {
                    transfers.push_back(transfer_id);
                }
            }
        }

        transfers
    }

    /// Get transfers for a hotspot
    pub fn get_hotspot_transfers(env: Env, hotspot_id: Symbol) -> Vec<Symbol> {
        let mut transfers = Vec::new(&env);
        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "transfer_count"))
            .unwrap_or(0);

        for i in 0..count {
            let transfer_id = Symbol::new(&env, &format!("TX_{}", i));
            if let Some(transfer) = env.storage().instance().get::<_, DataTransfer>(&transfer_id) {
                if transfer.hotspot_id == hotspot_id {
                    transfers.push_back(transfer_id);
                }
            }
        }

        transfers
    }

    /// Helper function to increment device count
    fn increment_device_count(env: &Env) {
        let mut stats: NetworkStats = env.storage()
            .instance()
            .get(&Symbol::new(&env, "network_stats"))
            .unwrap();
        stats.total_devices += 1;
        stats.last_updated = env.ledger().timestamp();
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "network_stats"), &stats);

        let count = env.storage()
            .instance()
            .get::<_, u32>(&Symbol::new(&env, "device_count"))
            .unwrap_or(0) + 1;
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "device_count"), &count);
    }

    /// Helper function to increment data transferred
    fn increment_data_transferred(env: &Env, amount: i128) {
        let mut stats: NetworkStats = env.storage()
            .instance()
            .get(&Symbol::new(&env, "network_stats"))
            .unwrap();
        stats.total_data_transferred += amount;
        stats.last_updated = env.ledger().timestamp();
        env.storage()
            .instance()
            .set(&Symbol::new(&env, "network_stats"), &stats);
    }
}
