# Database Design

SignalOps stores tenant data in MongoDB through Mongoose models.

## Core Collections

- `users`: platform users with hashed passwords and hashed refresh tokens.
- `organizations`: top-level tenants with owners and members.
- `teams`: bounded embedded team membership per organization.
- `services`: monitored systems scoped by organization and slug.
- `apikeys`: service ingestion credentials, stored as hashes.
- `logevents`: ingested service events with a 30-day TTL.
- `alertrules`: threshold rules by service, severity, level, and time window.
- `alerts`: deduplicated fired alert records.
- `incidents`: status-tracked operational incidents.
- `incidenttimelines`: append-only incident audit trail.
- `aianalyses`, `notifications`: schema-ready placeholders for later phases.

## Index Strategy

The MVP uses compound indexes for tenant-scoped lookups and uniqueness:

- `services`: `{ organization, slug }`
- `teams`: `{ organization, name }`
- `logevents`: `{ organization, service, level, timestamp }`
- `alerts`: unique `deduplicationKey`
