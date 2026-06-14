# Architecture

SignalOps uses a modular Express backend with a strict route-controller-service-model flow and a React frontend that calls the API through the same tenant-scoped routes.

```text
HTTP request
  -> route
  -> validation middleware
  -> controller
  -> service
  -> Mongoose model
  -> ApiResponse / ApiError
```

The backend is organized by feature modules under `backend/src/modules`. Cross-cutting concerns live under `backend/src/common`, while MongoDB models live under `backend/src/models`.

## Runtime Components

- API server: handles auth, tenant resources, ingestion, alert, and incident APIs.
- React console: gives operators one place to register services, generate ingestion keys, submit log events, manage rules, acknowledge alerts, and drive incident timelines.
- MongoDB: stores users, organizations, services, logs, alerts, incidents, and timelines.
- Redis/BullMQ: queues alert-evaluation jobs after log ingestion.
- Alert worker: consumes log-evaluation jobs and creates alerts/incidents when rules cross thresholds.

## Tenancy

Every organization-scoped query includes `organizationId`. Users gain access through organization ownership, direct membership, or embedded team membership.
