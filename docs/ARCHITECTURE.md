# OmniMesh Architecture

## Overview

OmniMesh is a decentralized wireless infrastructure platform built on the Stellar blockchain. It enables individuals to host hotspots that provide connectivity for IoT devices, creating a peer-to-peer network with token-based incentives.

## System Architecture

```
+-------------------+     +-------------------+     +-------------------+
|   Frontend        |     |   Backend API     |     |   Stellar Network |
|   (React + Web3)  |<--->|   (Node.js)       |<--->|   (Smart Contracts)|
+-------------------+     +-------------------+     +-------------------+
                                |
                                v
                       +-------------------+
                       |   PostgreSQL      |
                       |   Database        |
                       +-------------------+
```

## Components

### Frontend (React + TypeScript)
- **Technology Stack**: React 18, TypeScript, TailwindCSS, Web3.js
- **Features**: 
  - Wallet connection and management
  - Hotspot registration and monitoring
  - Device management
  - Rewards tracking
  - Network visualization
- **Pages**: Dashboard, Hotspots, Devices, Rewards, Network Map

### Backend API (Node.js + Express)
- **Technology Stack**: Node.js, Express, TypeScript, Prisma ORM
- **Features**:
  - RESTful API endpoints
  - Stellar blockchain integration
  - Authentication and authorization
  - Data validation and processing
  - Real-time network statistics

### Smart Contracts (Stellar Soroban)
- **Contracts**:
  - `OmniToken`: Token management (OMN)
  - `HotspotRegistry`: Hotspot registration and management
  - `RewardDistributor`: Reward calculation and distribution
  - `NetworkManager`: Network statistics and data tracking
- **Features**: Token rewards, hotspot management, data transfer tracking

### Database (PostgreSQL)
- **Schema**: Users, Hotspots, Devices, Rewards, Data Transfers
- **Features**: Persistent storage, analytics, reporting
- **ORM**: Prisma for type-safe database operations

## Data Flow

1. **Hotspot Registration**
   ```
   User -> Frontend -> Backend -> Stellar -> Database
   ```

2. **Device Data Transfer**
   ```
   Device -> Hotspot -> Backend -> Stellar -> Database
   ```

3. **Reward Calculation**
   ```
   Data Transfer -> Reward Contract -> Token Distribution
   ```

## Security Architecture

### Authentication
- JWT-based authentication
- Stellar wallet signature verification
- Role-based access control

### Data Security
- Encrypted database connections
- API rate limiting
- Input validation and sanitization
- CORS protection

### Blockchain Security
- Smart contract audits
- Multi-signature requirements for admin functions
- Transaction verification

## Network Topology

```
+----------------+     +----------------+     +----------------+
|   IoT Device   |<--->|   Hotspot      |<--->|   Other Devices|
+----------------+     +----------------+     +----------------+
                              |
                              v
                       +----------------+
                       |   Stellar      |
                       |   Network      |
                       +----------------+
```

## Incentive Mechanism

### Token Economics
- **OMN Token**: Native utility token
- **Rewards**: Distributed based on data transfer and coverage
- **Staking**: Required for hotspot registration

### Reward Calculation
```
Reward = Data_Transfer_Volume × Reward_Rate × Coverage_Bonus
```

### Distribution
- 70% to hotspot operators
- 20% to network maintenance
- 10% to development fund

## Scalability Considerations

### Horizontal Scaling
- Microservices architecture
- Load balancers
- Database sharding

### Stellar Integration
- Batch transactions
- Optimized contract calls
- Caching layer

### Performance Optimization
- Redis caching
- CDN for static assets
- Database indexing

## Monitoring and Analytics

### Metrics Tracked
- Network coverage
- Data transfer volumes
- Hotspot uptime
- Token distribution
- User activity

### Monitoring Tools
- Application performance monitoring
- Blockchain analytics
- Real-time dashboards
- Alert systems

## Deployment Architecture

### Development Environment
- Docker containers
- Local Stellar testnet
- PostgreSQL instance

### Production Environment
- Kubernetes orchestration
- Load-balanced services
- Managed database
- CDN deployment

## API Architecture

### RESTful Endpoints
```
/api/auth/*          - Authentication
/api/hotspots/*      - Hotspot management
/api/devices/*       - Device management
/api/rewards/*       - Reward system
/api/network/*       - Network statistics
```

### WebSocket Connections
- Real-time updates
- Live network status
- Reward notifications

## Integration Points

### External Services
- Stellar Network
- IoT device manufacturers
- Payment processors
- Analytics platforms

### Third-party APIs
- Geolocation services
- Weather data (for coverage optimization)
- Device firmware updates
- Network monitoring tools
