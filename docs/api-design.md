# API Design

All APIs are versioned under `/api/v1`.

## Response Shape

Success:

```json
{
  "statusCode": 200,
  "data": {},
  "message": "Success",
  "success": true
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

## Authentication

Protected routes use `Authorization: Bearer <accessToken>`.

The ingestion endpoint uses a service API key:

```http
X-SignalOps-Api-Key: sigops_live_...
```

Raw API keys are returned only once at creation time. The database stores only a SHA-256 hash and a short display prefix.
