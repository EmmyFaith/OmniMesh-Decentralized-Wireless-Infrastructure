# OmniMesh - Decentralized Wireless Infrastructure

## Overview

OmniMesh is a decentralized wireless network where individuals host "Hotspots"—small, low-power hardware devices—in their homes or offices to provide long-range connectivity for nearby IoT devices.

## The Problem

Building a massive 5G or IoT (Internet of Things) network is incredibly expensive for a single company. This leads to massive coverage "dead zones" in rural or low-income areas where big telcos don't find it profitable to build towers.

## The Solution

A decentralized wireless network owned by the people, creating a global, peer-to-peer wireless network for everything from smart pet collars and bike trackers to environmental sensors.

## Architecture

### Traditional Telecom vs OmniMesh (DeWi)

| Feature | Traditional Telecom | OmniMesh (DeWi) |
|---------|-------------------|-----------------|
| Ownership | Corporate Monopoly | Individual Contributors |
| Deployment | Slow & Expensive | Rapid & Grassroots |
| Cost to User | High Monthly Fees | Pay-per-packet (Micro-payments) |
| Incentive | Profit for Shareholders | Tokens for Coverage Providers |

## Project Structure

```
OmniMesh/
├── frontend/          # React Web3 application
├── backend/           # Node.js API server
├── smart-contracts/   # Stellar smart contracts
├── database/          # Database schemas and migrations
├── docs/             # Documentation
├── deployment/       # Docker and deployment configs
└── tests/            # Integration and unit tests
```

## Technology Stack

- **Frontend**: React, TypeScript, TailwindCSS, Web3.js
- **Backend**: Node.js, Express, TypeScript
- **Blockchain**: Stellar (Soroban smart contracts)
- **Database**: PostgreSQL with Prisma ORM
- **Infrastructure**: Docker, Kubernetes

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Stellar CLI
- PostgreSQL

### Installation

1. Clone the repository
2. Install dependencies: `npm run install:all`
3. Set up environment variables
4. Run database migrations: `npm run db:migrate`
5. Start development servers: `npm run dev`

## Features

- Hotspot registration and management
- Token rewards for coverage providers
- Device connectivity tracking
- Network coverage visualization
- Micro-payment processing
- Real-time network monitoring

## License

MIT License
