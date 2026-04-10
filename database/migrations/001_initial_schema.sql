-- Create users table
CREATE TABLE users (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    stellar_address VARCHAR(56) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create regions table
CREATE TABLE regions (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    name VARCHAR(255) UNIQUE NOT NULL,
    country_code VARCHAR(2) NOT NULL,
    timezone VARCHAR(50),
    total_hotspots INTEGER DEFAULT 0,
    active_hotspots INTEGER DEFAULT 0,
    total_devices INTEGER DEFAULT 0,
    coverage_percent DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create hotspots table
CREATE TABLE hotspots (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    user_id VARCHAR(25) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stellar_hotspot_id VARCHAR(56) UNIQUE NOT NULL,
    location VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'OFFLINE')),
    reward_rate DECIMAL(10,6) NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create reward_pools table
CREATE TABLE reward_pools (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    name VARCHAR(255) NOT NULL,
    total_allocated DECIMAL(20,6) NOT NULL,
    total_distributed DECIMAL(20,6) DEFAULT 0,
    reward_per_unit DECIMAL(10,6) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create devices table
CREATE TABLE devices (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    user_id VARCHAR(25) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stellar_device_id VARCHAR(56) UNIQUE NOT NULL,
    hotspot_id VARCHAR(25) NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    device_type VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'OFFLINE', 'ERROR')),
    battery_level INTEGER CHECK (battery_level >= 0 AND battery_level <= 100),
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_usage DECIMAL(15,6) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create reward_claims table
CREATE TABLE reward_claims (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    user_id VARCHAR(25) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hotspot_id VARCHAR(25) NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    reward_pool_id VARCHAR(25) REFERENCES reward_pools(id),
    stellar_claim_id VARCHAR(56) UNIQUE NOT NULL,
    amount DECIMAL(20,6) NOT NULL,
    data_units DECIMAL(15,6) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CLAIMED', 'VERIFIED', 'REJECTED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    claimed_at TIMESTAMP,
    verified_at TIMESTAMP
);

-- Create data_transfers table
CREATE TABLE data_transfers (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    device_id VARCHAR(25) NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    hotspot_id VARCHAR(25) NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    user_id VARCHAR(25) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stellar_tx_id VARCHAR(64) UNIQUE NOT NULL,
    data_amount DECIMAL(15,6) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP
);

-- Create network_stats table
CREATE TABLE network_stats (
    id VARCHAR(25) PRIMARY KEY DEFAULT (cuid()),
    total_hotspots INTEGER DEFAULT 0,
    active_hotspots INTEGER DEFAULT 0,
    total_devices INTEGER DEFAULT 0,
    active_devices INTEGER DEFAULT 0,
    total_data_transferred DECIMAL(20,6) DEFAULT 0,
    total_rewards_distributed DECIMAL(20,6) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_stellar_address ON users(stellar_address);
CREATE INDEX idx_hotspots_user_id ON hotspots(user_id);
CREATE INDEX idx_hotspots_status ON hotspots(status);
CREATE INDEX idx_hotspots_location ON hotspots(location);
CREATE INDEX idx_devices_user_id ON devices(user_id);
CREATE INDEX idx_devices_hotspot_id ON devices(hotspot_id);
CREATE INDEX idx_devices_status ON devices(status);
CREATE INDEX idx_reward_claims_user_id ON reward_claims(user_id);
CREATE INDEX idx_reward_claims_hotspot_id ON reward_claims(hotspot_id);
CREATE INDEX idx_reward_claims_status ON reward_claims(status);
CREATE INDEX idx_data_transfers_device_id ON data_transfers(device_id);
CREATE INDEX idx_data_transfers_hotspot_id ON data_transfers(hotspot_id);
CREATE INDEX idx_data_transfers_timestamp ON data_transfers(timestamp);
CREATE INDEX idx_data_transfers_verified ON data_transfers(verified);

-- Create trigger for updating updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_regions_updated_at BEFORE UPDATE ON regions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hotspots_updated_at BEFORE UPDATE ON hotspots FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reward_pools_updated_at BEFORE UPDATE ON reward_pools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_devices_updated_at BEFORE UPDATE ON devices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial network stats
INSERT INTO network_stats (id) VALUES (cuid());

-- Insert initial regions
INSERT INTO regions (name, country_code) VALUES 
('North America', 'US'),
('Europe', 'GB'),
('Asia Pacific', 'SG'),
('South America', 'BR'),
('Africa', 'ZA'),
('Oceania', 'AU');
