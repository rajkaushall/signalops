# Tradeoffs

- Express is used instead of NestJS to make architecture explicit and easy to discuss in interviews.
- MongoDB keeps log metadata flexible while still using indexes for tenant-scoped operational queries.
- Redis/BullMQ is enough for the MVP queue layer; Kafka would be a later high-throughput evolution.
- Refresh tokens are stored as bcrypt hashes, which prevents token replay from a database leak but makes token lookup require decoding the JWT first.
- API keys use deterministic SHA-256 hashes so ingestion can find keys quickly; raw keys are still shown only once.
