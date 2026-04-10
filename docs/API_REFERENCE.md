# OmniMesh API Reference

## Base URL
```
Development: http://localhost:3001
Production: https://api.omnimesh.io
```

## Authentication

All API endpoints (except authentication endpoints) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

Error responses:
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": "Additional error information"
  }
}
```

## Authentication Endpoints

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "stellarAddress": "GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "stellarAddress": "GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /api/auth/login
Authenticate a user and receive a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "stellarAddress": "GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /api/auth/verify-stellar
Verify a Stellar wallet signature.

**Request Body:**
```json
{
  "stellarAddress": "GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7",
  "signature": "signature_string_here",
  "message": "OmniMesh authentication message"
}
```

## Hotspot Endpoints

### POST /api/hotspots
Register a new hotspot.

**Request Body:**
```json
{
  "location": "San Francisco, CA",
  "rewardRate": 0.001,
  "latitude": 37.7749,
  "longitude": -122.4194
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotspot": {
      "id": "hs_123",
      "location": "San Francisco, CA",
      "status": "active",
      "rewardRate": 0.001,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### GET /api/hotspots
Get all hotspots for the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "hotspots": [
      {
        "id": "hs_123",
        "location": "San Francisco, CA",
        "status": "active",
        "rewardRate": 0.001,
        "createdAt": "2024-01-15T10:30:00Z",
        "lastHeartbeat": "2024-01-15T11:30:00Z",
        "connectedDevices": 23
      }
    ]
  }
}
```

### GET /api/hotspots/active
Get all active hotspots (public endpoint).

**Response:**
```json
{
  "success": true,
  "data": {
    "hotspots": [
      {
        "id": "hs_123",
        "location": "San Francisco, CA",
        "status": "active",
        "connectedDevices": 23
      }
    ]
  }
}
```

### PUT /api/hotspots/:hotspotId/status
Update hotspot status.

**Request Body:**
```json
{
  "status": "maintenance"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotspot": {
      "id": "hs_123",
      "status": "maintenance",
      "updatedAt": "2024-01-15T11:30:00Z"
    }
  }
}
```

### POST /api/hotspots/:hotspotId/heartbeat
Send heartbeat for a hotspot.

**Response:**
```json
{
  "success": true,
  "data": {
    "heartbeat": {
      "hotspotId": "hs_123",
      "lastHeartbeat": "2024-01-15T11:30:00Z"
    }
  }
}
```

## Device Endpoints

### POST /api/devices
Register a new device.

**Request Body:**
```json
{
  "deviceType": "Pet Tracker",
  "hotspotId": "hs_123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "device": {
      "id": "dev_123",
      "deviceType": "Pet Tracker",
      "hotspotId": "hs_123",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### GET /api/devices
Get all devices for the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "devices": [
      {
        "id": "dev_123",
        "deviceType": "Pet Tracker",
        "hotspotId": "hs_123",
        "status": "active",
        "lastActive": "2024-01-15T11:30:00Z",
        "dataUsage": 2.3,
        "batteryLevel": 85,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### GET /api/devices/:deviceId/usage
Get device usage statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "device": {
      "id": "dev_123",
      "deviceType": "Pet Tracker",
      "totalDataUsage": 2.3,
      "lastActive": "2024-01-15T11:30:00Z"
    },
    "usage": {
      "daily": [0.1, 0.2, 0.15, 0.3, 0.25],
      "weekly": [1.2, 1.5, 1.8, 2.1, 2.3],
      "monthly": [45.2, 48.1, 52.3, 49.8]
    },
    "recentTransfers": [
      {
        "id": "tx_123",
        "dataAmount": 0.5,
        "timestamp": "2024-01-15T11:30:00Z"
      }
    ]
  }
}
```

### PUT /api/devices/:deviceId/status
Update device status.

**Request Body:**
```json
{
  "status": "inactive",
  "batteryLevel": 75
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "device": {
      "id": "dev_123",
      "status": "inactive",
      "batteryLevel": 75,
      "lastActive": "2024-01-15T11:30:00Z"
    }
  }
}
```

### POST /api/devices/transfer
Record data transfer.

**Request Body:**
```json
{
  "deviceId": "dev_123",
  "dataAmount": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transfer": {
      "id": "tx_123",
      "deviceId": "dev_123",
      "dataAmount": 0.5,
      "timestamp": "2024-01-15T11:30:00Z"
    }
  }
}
```

## Reward Endpoints

### GET /api/rewards
Get all rewards for the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "rewards": [
      {
        "id": "claim_123",
        "type": "hotspot_reward",
        "amount": 145.50,
        "status": "claimed",
        "hotspotId": "hs_123",
        "createdAt": "2024-01-15T10:30:00Z",
        "claimedAt": "2024-01-15T11:30:00Z"
      }
    ],
    "summary": {
      "totalEarned": 511.05,
      "pendingRewards": 78.30,
      "totalRewards": 3
    }
  }
}
```

### POST /api/rewards/claim
Create a reward claim.

**Request Body:**
```json
{
  "hotspotId": "hs_123",
  "dataUnits": 145500,
  "poolId": "pool_01"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "claim": {
      "id": "claim_124",
      "hotspotId": "hs_123",
      "amount": 145.50,
      "dataUnits": 145500,
      "status": "pending",
      "createdAt": "2024-01-15T11:30:00Z"
    }
  }
}
```

### PUT /api/rewards/:claimId/claim
Claim rewards.

**Response:**
```json
{
  "success": true,
  "data": {
    "claim": {
      "id": "claim_124",
      "amount": 145.50,
      "status": "claimed",
      "claimedAt": "2024-01-15T11:30:00Z"
    }
  }
}
```

### GET /api/rewards/pools
Get all reward pools.

**Response:**
```json
{
  "success": true,
  "data": {
    "pools": [
      {
        "id": "pool_01",
        "name": "Hotspot Operations Pool",
        "totalAllocated": 1000000,
        "totalDistributed": 511050,
        "rewardPerUnit": 0.001,
        "isActive": true
      }
    ]
  }
}
```

### GET /api/rewards/stats
Get reward statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "userStats": {
      "totalEarned": 511.05,
      "monthlyEarnings": 145.50,
      "pendingRewards": 78.30,
      "totalClaims": 3
    },
    "networkStats": {
      "totalDistributed": 2500000,
      "activeClaimants": 1234,
      "averageReward": 187.50
    }
  }
}
```

## Network Endpoints

### GET /api/network/stats
Get network statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalHotspots": 1234,
    "activeHotspots": 1156,
    "totalDevices": 45678,
    "activeDevices": 42123,
    "totalDataTransferred": 1234567.89,
    "totalRewardsDistributed": 2500000,
    "lastUpdated": "2024-01-15T11:30:00Z"
  }
}
```

### GET /api/network/regions
Get regional statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "regions": [
      {
        "id": "region_01",
        "name": "North America",
        "countryCode": "US",
        "totalHotspots": 456,
        "activeHotspots": 423,
        "totalDevices": 12345,
        "coveragePercent": 92.0
      }
    ]
  }
}
```

## Error Codes

| Code | Description |
|------|-------------|
| AUTH_001 | Invalid credentials |
| AUTH_002 | Token expired |
| AUTH_003 | Insufficient permissions |
| HS_001 | Hotspot not found |
| HS_002 | Hotspot already exists |
| DEV_001 | Device not found |
| DEV_002 | Device already exists |
| REWARD_001 | Insufficient reward pool balance |
| REWARD_002 | Claim already processed |
| NETWORK_001 | Service unavailable |

## Rate Limits

- Authentication endpoints: 5 requests per minute
- Hotspot operations: 100 requests per minute
- Device operations: 200 requests per minute
- Reward operations: 50 requests per minute
- Network statistics: 1000 requests per minute

## WebSocket Events

### Connection
```
ws://localhost:3001/ws
```

### Events
- `hotspot_status_update`
- `device_data_transfer`
- `reward_claim_created`
- `reward_claimed`
- `network_stats_update`

### Event Format
```json
{
  "event": "hotspot_status_update",
  "data": {
    "hotspotId": "hs_123",
    "status": "active",
    "timestamp": "2024-01-15T11:30:00Z"
  }
}
```
