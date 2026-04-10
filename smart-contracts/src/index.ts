export { OmniToken } from '../contracts/OmniToken';
export { HotspotRegistry } from '../contracts/HotspotRegistry';
export { RewardDistributor } from '../contracts/RewardDistributor';
export { NetworkManager } from '../contracts/NetworkManager';

// Contract interfaces and types
export interface Hotspot {
  id: string;
  owner: string;
  location: string;
  status: 'active' | 'inactive' | 'maintenance';
  reward_rate: number;
  created_at: number;
  last_heartbeat: number;
}

export interface Device {
  id: string;
  owner: string;
  device_type: string;
  hotspot_id: string;
  last_active: number;
  data_usage: number;
  is_active: boolean;
}

export interface RewardPool {
  id: string;
  name: string;
  total_allocated: number;
  total_distributed: number;
  reward_per_unit: number;
  is_active: boolean;
}

export interface RewardClaim {
  id: string;
  hotspot_id: string;
  claimant: string;
  amount: number;
  data_units: number;
  timestamp: number;
  claimed: boolean;
}

export interface NetworkStats {
  total_hotspots: number;
  active_hotspots: number;
  total_devices: number;
  total_data_transferred: number;
  last_updated: number;
}

export interface DataTransfer {
  id: string;
  device_id: string;
  hotspot_id: string;
  data_amount: number;
  timestamp: number;
  verified: boolean;
}
