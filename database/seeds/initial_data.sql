-- Seed initial data for OmniMesh development

-- Insert sample users
INSERT INTO users (id, email, password_hash, stellar_address) VALUES
('user_01', 'admin@omnimesh.io', '$2b$10$example_hash_here', 'GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7'),
('user_02', 'provider1@omnimesh.io', '$2b$10$example_hash_here', 'GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7'),
('user_03', 'provider2@omnimesh.io', '$2b$10$example_hash_here', 'GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');

-- Insert sample reward pools
INSERT INTO reward_pools (id, name, total_allocated, reward_per_unit) VALUES
('pool_01', 'Hotspot Operations Pool', 1000000.0, 0.001),
('pool_02', 'Data Transfer Pool', 500000.0, 0.0005),
('pool_03', 'Network Coverage Bonus', 250000.0, 0.002);

-- Insert sample hotspots
INSERT INTO hotspots (id, user_id, stellar_hotspot_id, location, status, reward_rate, latitude, longitude) VALUES
('hs_01', 'user_02', 'HS_SAN_FRANCISCO_001', 'San Francisco, CA', 'ACTIVE', 0.001, 37.7749, -122.4194),
('hs_02', 'user_02', 'HS_NEW_YORK_001', 'New York, NY', 'ACTIVE', 0.001, 40.7128, -74.0060),
('hs_03', 'user_03', 'HS_AUSTIN_001', 'Austin, TX', 'MAINTENANCE', 0.001, 30.2672, -97.7431),
('hs_04', 'user_03', 'HS_SEATTLE_001', 'Seattle, WA', 'ACTIVE', 0.001, 47.6062, -122.3321);

-- Insert sample devices
INSERT INTO devices (id, user_id, stellar_device_id, hotspot_id, device_type, status, battery_level, data_usage) VALUES
('dev_01', 'user_01', 'DEV_PET_COLLAR_001', 'hs_01', 'Pet Tracker', 'ACTIVE', 85, 2.3),
('dev_02', 'user_01', 'DEV_BIKE_TRACKER_001', 'hs_02', 'GPS Tracker', 'ACTIVE', 92, 1.8),
('dev_03', 'user_01', 'DEV_ENV_SENSOR_001', 'hs_03', 'Environmental Sensor', 'OFFLINE', 45, 0.5),
('dev_04', 'user_01', 'DEV_SMART_METER_001', 'hs_04', 'Smart Meter', 'ACTIVE', 78, 5.2);

-- Insert sample reward claims
INSERT INTO reward_claims (id, user_id, hotspot_id, reward_pool_id, stellar_claim_id, amount, data_units, status) VALUES
('claim_01', 'user_02', 'hs_01', 'pool_01', 'CLAIM_SF_001', 145.50, 145500.0, 'CLAIMED'),
('claim_02', 'user_02', 'hs_02', 'pool_01', 'CLAIM_NY_001', 287.25, 287250.0, 'CLAIMED'),
('claim_03', 'user_03', 'hs_04', 'pool_01', 'CLAIM_SEA_001', 78.30, 78300.0, 'PENDING');

-- Insert sample data transfers
INSERT INTO data_transfers (id, device_id, hotspot_id, user_id, stellar_tx_id, data_amount, verified) VALUES
('tx_01', 'dev_01', 'hs_01', 'user_01', 'TX_DEV_001', 0.5, true),
('tx_02', 'dev_02', 'hs_02', 'user_01', 'TX_DEV_002', 0.3, true),
('tx_03', 'dev_04', 'hs_04', 'user_01', 'TX_DEV_003', 1.2, false),
('tx_04', 'dev_01', 'hs_01', 'user_01', 'TX_DEV_004', 0.8, true);

-- Update network stats with sample data
UPDATE network_stats SET 
    total_hotspots = 4,
    active_hotspots = 3,
    total_devices = 4,
    active_devices = 3,
    total_data_transferred = 2.8,
    total_rewards_distributed = 511.05,
    last_updated = CURRENT_TIMESTAMP;

-- Update region stats
UPDATE regions SET 
    total_hotspots = 2,
    active_hotspots = 2,
    total_devices = 2,
    coverage_percent = 92.0
WHERE name = 'North America';

UPDATE regions SET 
    total_hotspots = 1,
    active_hotspots = 1,
    total_devices = 1,
    coverage_percent = 85.0
WHERE name = 'Europe';

UPDATE regions SET 
    total_hotspots = 1,
    active_hotspots = 0,
    total_devices = 1,
    coverage_percent = 78.0
WHERE name = 'Asia Pacific';
