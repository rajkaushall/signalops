# Queue Design

Log ingestion should remain fast, so alert evaluation is pushed into BullMQ.

```text
POST /api/v1/ingestion/events
  -> save LogEvent
  -> enqueue alert-evaluation job
  -> worker counts matching events in the rule window
  -> create/update Alert
  -> create linked Incident
  -> append IncidentTimeline events
```

Jobs retry three times with exponential backoff. In test mode, alert evaluation runs synchronously to keep integration tests deterministic without Redis.
