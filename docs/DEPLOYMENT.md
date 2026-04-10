# OmniMesh Deployment Guide

## Overview

This guide covers the deployment of the OmniMesh decentralized wireless infrastructure platform across different environments.

## Prerequisites

### Development Environment
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+
- Stellar CLI
- Git

### Production Environment
- Kubernetes cluster
- Managed PostgreSQL service
- Container registry
- SSL certificates
- Domain names

## Environment Variables

### Backend Environment Variables
```bash
# Server Configuration
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://app.omnimesh.io

# Database
DATABASE_URL=postgresql://user:password@host:5432/omnimesh

# Stellar Configuration
STELLAR_NETWORK=public
STELLAR_HORIZON_URL=https://horizon.stellar.org
STELLAR_CONTRACT_ADDRESS=GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Redis (for caching)
REDIS_URL=redis://host:6379

# Monitoring
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=info
```

### Frontend Environment Variables
```bash
REACT_APP_API_URL=https://api.omnimesh.io
REACT_APP_STELLAR_NETWORK=public
REACT_APP_STELLAR_CONTRACT_ADDRESS=GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Development Deployment

### Local Development Setup

1. **Clone the repository**
```bash
git clone https://github.com/omnimesh/omnimesh.git
cd omnimesh
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start local services with Docker Compose**
```bash
docker-compose -f docker-compose.dev.yml up -d
```

4. **Install dependencies**
```bash
# Backend
cd backend
npm install
npm run build

# Frontend
cd ../frontend
npm install
npm run build

# Smart Contracts
cd ../smart-contracts
npm install
```

5. **Run database migrations**
```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

6. **Deploy smart contracts**
```bash
cd ../smart-contracts
npm run deploy:testnet
```

7. **Start development servers**
```bash
# Backend
cd backend
npm run dev

# Frontend (in separate terminal)
cd frontend
npm start
```

### Docker Development

```bash
# Build all services
docker-compose -f docker-compose.dev.yml build

# Start services
docker-compose -f docker-compose.dev.yml up

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

## Production Deployment

### Kubernetes Deployment

#### 1. Prepare Namespace and ConfigMaps

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: omnimesh
---
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: omnimesh-config
  namespace: omnimesh
data:
  NODE_ENV: "production"
  PORT: "3001"
  LOG_LEVEL: "info"
```

#### 2. Deploy Secrets

```yaml
# secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: omnimesh-secrets
  namespace: omnimesh
type: Opaque
data:
  DATABASE_URL: <base64-encoded-database-url>
  JWT_SECRET: <base64-encoded-jwt-secret>
  STELLAR_CONTRACT_ADDRESS: <base64-encoded-stellar-address>
```

#### 3. Deploy Backend Service

```yaml
# backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: omnimesh-backend
  namespace: omnimesh
spec:
  replicas: 3
  selector:
    matchLabels:
      app: omnimesh-backend
  template:
    metadata:
      labels:
        app: omnimesh-backend
    spec:
      containers:
      - name: backend
        image: omnimesh/backend:latest
        ports:
        - containerPort: 3001
        envFrom:
        - configMapRef:
            name: omnimesh-config
        - secretRef:
            name: omnimesh-secrets
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
---
# backend-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: omnimesh-backend-service
  namespace: omnimesh
spec:
  selector:
    app: omnimesh-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3001
  type: ClusterIP
```

#### 4. Deploy Frontend

```yaml
# frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: omnimesh-frontend
  namespace: omnimesh
spec:
  replicas: 2
  selector:
    matchLabels:
      app: omnimesh-frontend
  template:
    metadata:
      labels:
        app: omnimesh-frontend
    spec:
      containers:
      - name: frontend
        image: omnimesh/frontend:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
# frontend-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: omnimesh-frontend-service
  namespace: omnimesh
spec:
  selector:
    app: omnimesh-frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
  type: ClusterIP
```

#### 5. Configure Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: omnimesh-ingress
  namespace: omnimesh
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - app.omnimesh.io
    - api.omnimesh.io
    secretName: omnimesh-tls
  rules:
  - host: app.omnimesh.io
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: omnimesh-frontend-service
            port:
              number: 80
  - host: api.omnimesh.io
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: omnimesh-backend-service
            port:
              number: 80
```

### Database Setup

#### Managed PostgreSQL (Recommended)

1. **Create PostgreSQL instance**
   - AWS RDS, Google Cloud SQL, or similar
   - Configure with at least 2 vCPUs and 4GB RAM
   - Enable automated backups
   - Configure read replicas for scaling

2. **Configure connection**
```bash
# Update DATABASE_URL in secrets
DATABASE_URL=postgresql://username:password@host:5432/omnimesh
```

3. **Run migrations**
```bash
kubectl exec -it deployment/omnimesh-backend -- npx prisma migrate deploy
```

#### Self-hosted PostgreSQL

```yaml
# postgres-deployment.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: omnimesh
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:14
        env:
        - name: POSTGRES_DB
          value: omnimesh
        - name: POSTGRES_USER
          value: omnimesh
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: postgres-secret
              key: password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
  volumeClaimTemplates:
  - metadata:
      name: postgres-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 20Gi
```

### Smart Contract Deployment

#### Testnet Deployment

```bash
cd smart-contracts

# Deploy to testnet
npm run deploy:testnet

# Verify deployment
npm run verify:testnet

# Update environment variables
export STELLAR_CONTRACT_ADDRESS=<deployed-contract-address>
```

#### Mainnet Deployment

```bash
# Deploy to mainnet
npm run deploy:mainnet

# Verify deployment
npm run verify:mainnet

# Update production secrets
kubectl create secret generic stellar-contracts \
  --from-literal=contract-address=<deployed-address> \
  --namespace=omnimesh
```

### Monitoring and Logging

#### Prometheus Monitoring

```yaml
# prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'omnimesh-backend'
      static_configs:
      - targets: ['omnimesh-backend-service:80']
      metrics_path: /metrics
```

#### Log Aggregation

```yaml
# fluentd-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: fluentd-config
data:
  fluent.conf: |
    <source>
      @type tail
      path /var/log/containers/*omnimesh*.log
      pos_file /var/log/fluentd-containers.log.pos
      tag kubernetes.*
      format json
    </source>
```

## CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy OmniMesh

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    - name: Install dependencies
      run: npm ci
    - name: Run tests
      run: npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Build Docker images
      run: |
        docker build -t omnimesh/backend:${{ github.sha }} ./backend
        docker build -t omnimesh/frontend:${{ github.sha }} ./frontend
    - name: Push to registry
      run: |
        docker push omnimesh/backend:${{ github.sha }}
        docker push omnimesh/frontend:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
    - name: Deploy to Kubernetes
      run: |
        kubectl set image deployment/omnimesh-backend backend=omnimesh/backend:${{ github.sha }}
        kubectl set image deployment/omnimesh-frontend frontend=omnimesh/frontend:${{ github.sha }}
```

## Security Considerations

### Network Security
- Use HTTPS everywhere
- Implement proper CORS policies
- Configure firewall rules
- Use private networks for database connections

### Application Security
- Validate all inputs
- Implement rate limiting
- Use secure headers
- Regular security audits

### Blockchain Security
- Multi-signature wallets
- Contract audits
- Transaction monitoring
- Key management best practices

## Scaling Considerations

### Horizontal Scaling
- Auto-scaling based on CPU/memory usage
- Database read replicas
- Load balancers
- CDN for static assets

### Database Optimization
- Proper indexing
- Connection pooling
- Query optimization
- Regular maintenance

### Caching Strategy
- Redis for session storage
- API response caching
- Database query caching
- CDN caching

## Backup and Recovery

### Database Backups
- Automated daily backups
- Point-in-time recovery
- Cross-region replication
- Backup verification

### Application Backups
- Configuration backups
- SSL certificates
- Deployment scripts
- Documentation

## Troubleshooting

### Common Issues

#### Database Connection Errors
```bash
# Check database connectivity
kubectl exec -it deployment/omnimesh-backend -- npm run db:check

# View database logs
kubectl logs deployment/postgres
```

#### Smart Contract Issues
```bash
# Verify contract deployment
npm run verify:mainnet

# Check contract balance
npm run contract:balance
```

#### Performance Issues
```bash
# Check resource usage
kubectl top pods

# View application metrics
kubectl port-forward svc/omnimesh-backend-service 3001:80
```

### Monitoring Dashboards
- Grafana for metrics visualization
- Kibana for log analysis
- Prometheus for alerting
- Custom health checks

## Maintenance

### Regular Tasks
- Update dependencies
- Security patches
- Database maintenance
- Certificate renewal

### Updates and Upgrades
- Rolling deployments
- Blue-green deployments
- Canary releases
- Feature flags

This deployment guide provides comprehensive instructions for deploying OmniMesh across different environments, from local development to production Kubernetes clusters.
