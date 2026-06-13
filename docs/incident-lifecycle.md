# Incident Lifecycle

Incident statuses move forward through a small state machine:

```text
triggered -> acknowledged -> investigating -> resolved -> closed
triggered -> investigating -> resolved -> closed
triggered -> resolved -> closed
```

Invalid jumps, such as `triggered -> closed`, return `409 Conflict`.

Every status change writes an append-only timeline event with the actor, message, previous status, and next status.
