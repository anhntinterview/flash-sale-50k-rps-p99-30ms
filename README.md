# 🚀 Flash Sale System

High-performance Flash Sale system designed to handle high concurrency traffic with strong consistency guarantees and horizontal scalability.

---

# 📌 1. System Overview

The system is built to simulate and validate a real-world flash sale scenario with the following goals:

## Functional Goals

- Prevent overselling under extreme concurrency
- Guarantee atomic stock deduction
- Ensure idempotent purchase behavior
- Handle duplicate requests safely
- Provide consistent API responses

## Performance Goals

- Sustain ~1000 requests per second (single-node benchmark)
- Maintain 0% failure rate under tested load
- Keep P95 latency under ~2 seconds
- Remain stable during sustained traffic (2 minutes continuous test)

## Scalability Goals

- Horizontally scalable backend architecture
- Redis-based atomic control for safe concurrency
- Linear scaling potential by adding backend instances

---

# 🗺 1.2. System Architecture Diagram

## High-Level Architecture

![alt text](image.png)

![alt text](image-1.png)

---

# 🏗 2. Technology Stack

## Backend

- Node.js (REST API)
- Redis 7 (Cluster Mode – 3 nodes)
- PostgreSQL 15
- Docker

## Frontend

- Next.js
- HTTP API integration

## Load Testing

- k6 (constant-arrival-rate model)

---

# 🧩 3. How to Run the System

## Preprocess - Install be, fe and postgres prisma

```
npx prisma init
```

prisma schema structure

```
be/
 ├── prisma/
 │    └── schema.prisma
 └── .env
```

be/prisma/schema.prisma

```
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Order {
  id        String   @id
  userId    String
  productId String
  createdAt DateTime @default(now())

  @@unique([userId, productId])
}
```

- generate client
  `npx prisma generate`

- migrate in local
  `npx prisma migrate dev --name init`

- migrate in container
  `docker exec -it flash_be npx prisma migrate dev --name init`

make sure you added .env
for be

```
DATABASE_URL="postgresql://flash:flash@postgres:5432/flashsale?schema=public"
REDIS_CLUSTER_NODES=redis-node-1:6379,redis-node-2:6379,redis-node-3:6379
NODE_ENV=development
```

add .env.local
for fe

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Step 1 – Start Infrastructure

```
docker compose build
# or docker compose build --no-cache
```

Start infrastructure first

```
docker compose up -d postgres redis-node-1 redis-node-2 redis-node-3
```

Ensure services are running:

```
docker ps
```

create cluster

```
docker exec -it redis-node-1 redis-cli --cluster create \
redis-node-1:6379 \
redis-node-2:6379 \
redis-node-3:6379 \
--cluster-replicas 0
```

type
`yes`
check cluster ok
`docker exec -it redis-node-1 redis-cli cluster info`
`cluster_state:ok`

### Create database schema (Prisma)

Access to container backend:

```
docker exec -it flash_be sh
```

execute:

```
npx prisma db push
```

Prisma are going to create table:

```
Order
```

Exit container:

```
exit
```

### Implement stock to Redis

Run script:

```
docker exec -it flash_be npm run init:stock
```

If execute successfullt:

```
Redis Cluster is connecting
PING OK
Stock was set: 100000
6️⃣ Kiểm tra Redis key
```

Access to redis:

```
docker exec -it redis-node-1 redis-cli -c
```

check stock:

```
GET flash:stock:{product-001}
```

Expected:

```
100000
```

Start backend + worker
After Redis Cluster OK

```
docker compose up -d be worker
```

check log
`docker logs -f flash_be`
`docker logs -f flash_worker`

## Step 2 – Verify Backend

```
curl http://localhost:3000
```

Expected:

```
{"message":"Cannot GET /","error":"Not Found","statusCode":404}
```

This confirms backend is reachable.

## Step 3 – Verify Frontend

Open:

```
http://localhost:3001
```

# 🧰 3.1. Manual API Test (curl)

✅ 1. Test Normal Purchase

```
curl -X POST http://localhost:3000/sale/product-001 \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-001"}'
```

Expected:

```
{"message":"Success"}
```

# 🔁 3.2. Test Duplicate Purchase

```
curl -X POST http://localhost:3000/sale/product-001 \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-001"}'
```

Expected:

```
{"message":"Duplicate order"}
```

Stock must NOT decrease again.

# ❌ 3.3 Test Sold Out Case

After stock reaches zero:

```
curl -X POST http://localhost:3000/sale/product-001 \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-999"}'
```

Expected:

```
{"message":"Sold out"}
```

# ⚡ 3.4. Concurrent Purchase Test (Shell)

Simulate 100 concurrent users:

```
for i in {1..100}
do
  curl -X POST http://localhost:3000/sale/product-001 \
    -H "Content-Type: application/json" \
    -d "{\"userId\":\"concurrent-$i\"}" &
done
wait
```

This validates:

- No overselling
- No race condition
- Correct duplicate handling

---

# 3.4. Service Overview

| Service      | Port | Description        |
| ------------ | ---- | ------------------ |
| flash_fe     | 3001 | Frontend           |
| flash_be     | 3000 | Backend API        |
| redis-node-1 | 7001 | Redis Cluster Node |
| redis-node-2 | 7002 | Redis Cluster Node |
| redis-node-3 | 7003 | Redis Cluster Node |
| postgres     | 5432 | Database           |

---

# 🔒 4. Oversell Prevention Mechanism

The system prevents overselling using:

- Redis atomic Lua script
- Key pattern: `flash:stock:{productId}`
- Atomic stock decrement
- Rollback when stock < 0

Guarantees:

- No race conditions
- No overselling
- No duplicate orders

---

# 📊 5. Load Test Configuration

## Test Strategy

Constant Arrival Rate

- Target: 1000 requests/second
- Duration: 2 minutes
- Executor: constant-arrival-rate

## k6 Configuration

```
export const options = {
  scenarios: {
    flash_sale: {
      executor: "constant-arrival-rate",
      rate: 1000,
      timeUnit: "1s",
      duration: "2m",
      preAllocatedVUs: 1000,
      maxVUs: 3000,
    },
  },
};
```

## Load Test Results

## Throughput

- Target: 1000 RPS
- Achieved: 968 RPS
- Total Requests: 117,092
- Failure Rate: 0%

## Latency Metrics

| Metric  | Value |
| ------- | ----- |
| Average | 1.03s |
| Median  | 939ms |
| P90     | 1.51s |
| P95     | 1.7s  |
| Max     | 12.8s |

---

## Observations

- 95% of requests completed under 1.7 seconds
- No system crashes
- Zero error rate
- Redis is not the bottleneck
- Primary bottleneck: Node.js CPU (event loop saturation)

---

## ⚙️ 7. Concurrency Analysis

To sustain ~1000 RPS:

- ~1000 concurrent active requests
- k6 scaled up to ~2000 VUs

This aligns with the observed average latency (~1 second).

## 🚀 8. Scalability Estimation

Based on current benchmark results:

| Target Load | Estimated Backend Instances |
| ----------- | --------------------------- |
| 10,000 RPS  | ~10 instances               |
| 50,000 RPS  | ~50 instances               |

Since stock logic is handled atomically in Redis, horizontal scaling is near-linear at the backend layer.

## ✅ 9. Conclusion

The Flash Sale system:

- Sustainably handles ~1000 RPS on a single node
- Achieves 0% failure rate under load
- Prevents overselling
- Is horizontally scalable
- Is production-ready for real-world flash sale events

---

## 🔮 10. Future Improvements

- Optimize Node.js event loop performance
- Offload DB writes to asynchronous workers
- Introduce load balancer
- Deploy production-grade Redis cluster
- Add monitoring and autoscaling
