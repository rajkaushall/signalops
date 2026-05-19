# SignalOps — AI-Powered Incident Management Platform

SignalOps is a production-grade, AI-powered incident management platform 
that helps engineering teams detect, investigate, and resolve service incidents.

## Problem Statement

Engineering teams operating distributed systems need fast alerting, 
clear timelines, root cause insights, and quality postmortems when incidents occur.
SignalOps connects log ingestion → alert rules → incident tracking → 
AI root cause analysis → postmortem generation into one cohesive platform.

## Tech Stack

| Area       | Technology                          |
|------------|-------------------------------------|
| Backend    | Node.js, Express.js                 |
| Frontend   | React.js, Vite                      |
| Database   | MongoDB, Mongoose                   |
| Cache      | Redis                               |
| Queue      | BullMQ                              |
| AI         | OpenAI API                          |
| Auth       | JWT + Refresh Tokens                |
| DevOps     | Docker, Docker Compose              |
| CI/CD      | GitHub Actions                      |
| Monitoring | Prometheus, Grafana                 |
| Load Test  | k6                                  |

## MVP Workflow

1. User registers and authenticates
2. User creates an organization
3. User registers services
4. Services send log events via ingestion API
5. Alert rules evaluate log patterns
6. Alerts automatically create incidents
7. Incidents track a timeline of events
8. AI generates root cause analysis and summary
9. Team is notified via Slack
10. AI generates postmortem report

## Current Status
Phase 0 — Project planning and setup