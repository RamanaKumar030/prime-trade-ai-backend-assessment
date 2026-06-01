# Scalability Note

This project is designed so new modules can be added without rewriting existing code.

## Current Scalable Structure

- Routes are versioned under `/api/v1`, so future breaking changes can be introduced as `/api/v2`.
- Models, schemas, services, and routes are separated.
- Business logic lives in services, not directly inside route handlers.
- Database access uses SQLAlchemy, making it easy to switch from local SQLite to production PostgreSQL.
- JWT security is centralized in `app/core/security.py`.
- Role-based access is reusable through dependencies like `get_current_user` and `require_admin`.

## Production Scaling Plan

### 1. Database

Use managed PostgreSQL with:

- Read replicas for read-heavy traffic
- Connection pooling through PgBouncer
- Alembic migrations for schema changes
- Indexes on commonly queried fields like `email`, `owner_id`, and `created_at`

### 2. Caching

Add Redis for:

- Frequently accessed dashboard data
- Rate limiting
- Session/token blacklist if logout invalidation is needed
- Background job queues

### 3. Load Balancing

Deploy multiple backend containers behind a load balancer such as:

- Nginx
- AWS Application Load Balancer
- Render/Fly.io/Railway autoscaling layer

### 4. Microservices Evolution

When the system grows, split modules into services:

- Auth service
- Product service
- Notification service
- Analytics service

Each service can own its database and communicate through REST, gRPC, or message queues.

### 5. Observability

Add:

- Structured logging
- Error tracking through Sentry
- Metrics with Prometheus/Grafana
- Request tracing with OpenTelemetry

### 6. Security Hardening

For production:

- Store secrets in cloud secret managers
- Rotate JWT secrets periodically
- Use HTTPS only
- Add refresh tokens
- Add rate limiting
- Add audit logs for admin actions
- Add stricter CORS origins
