# SignalOps

SignalOps is an AI-ready incident management platform for engineering teams. It connects service log ingestion, alert rules, incident tracking, timeline evidence, and a browser-based command console into one workflow inspired by PagerDuty, Datadog alerts, and Incident.io.

## MVP

The current MVP includes production-style backend architecture plus a usable React operations console:

- JWT authentication with refresh-token rotation
- Multi-tenant organizations, teams, and services
- Per-service ingestion API keys with one-time raw key display
- Log ingestion through `X-SignalOps-Api-Key`
- Redis/BullMQ alert-evaluation worker
- Threshold alert rules with deduplication
- Automatic incident creation and append-only incident timelines
- React console for auth, tenant setup, services, API keys, ingestion, rules, alerts, incidents, and timelines
- Jest + Supertest integration tests on MongoDB Memory Server
- Docker Compose for MongoDB and Redis
- GitHub Actions backend CI

OpenAI analysis, Slack notifications, Prometheus/Grafana, and k6 load tests are intentionally deferred after the MVP.

## Tech Stack

| Area | Technology |
| --- | --- |
| API | Node.js, Express |
| Database | MongoDB, Mongoose |
| Queue | Redis, BullMQ |
| Auth | JWT, bcryptjs |
| Validation | Zod |
| Frontend | React, Vite, lucide-react |
| Tests | Jest, Supertest, mongodb-memory-server |
| DevOps | Docker Compose, GitHub Actions |
| Future AI | OpenAI API |

## Quick Start

```bash
git clone https://github.com/rajkaushall/signalops.git
cd signalops/backend
npm install
copy .env.example .env
```

Install the frontend:

```bash
cd ../frontend
npm install
copy .env.example .env
```

Start local infrastructure:

```bash
cd ..
docker compose -f infra/docker-compose.yml up -d
```

Run the API and worker in separate terminals:

```bash
cd backend
npm run dev
```

```bash
cd backend
npm run worker:alerts
```

Run the frontend console:

```bash
cd frontend
npm run dev
```

Health check:

```bash
curl http://localhost:5000/api/v1/health
```

Frontend URL:

```text
http://localhost:3000
```

## API Overview

Auth:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

Tenant resources:

- `/api/v1/organizations`
- `/api/v1/organizations/:organizationId/teams`
- `/api/v1/organizations/:organizationId/services`
- `/api/v1/organizations/:organizationId/services/:serviceId/api-keys`

Incident workflow:

- `POST /api/v1/ingestion/events`
- `/api/v1/organizations/:organizationId/alert-rules`
- `/api/v1/organizations/:organizationId/alerts`
- `/api/v1/organizations/:organizationId/incidents`
- `/api/v1/organizations/:organizationId/incidents/:incidentId/timeline`

## Development

```bash
cd backend
npm test
npm run lint
```

The test suite uses MongoDB Memory Server and runs alert evaluation synchronously in test mode, so Redis is not required for tests.

Frontend production build:

```bash
cd frontend
npm run build
```
