# AI Design

AI is intentionally schema-ready but not active in this backend MVP.

The future AI worker will read incident details, linked alerts, timeline events, and recent log context to generate:

- Root cause analysis
- Incident summary
- Structured postmortem draft

Before implementing live OpenAI calls, the project must complete the secure `OPENAI_API_KEY` credential gate and keep the key in an ignored local env file.
