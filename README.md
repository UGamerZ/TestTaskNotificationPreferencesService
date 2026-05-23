# Notification Preferences Service

Senior Backend NodeJS Developer evaluation task implementation using NestJS, PostgreSQL, and TypeScript.

## Architecture

The project follows a Domain-Driven Design (DDD) modular architecture:
- **Domain Layer (`src/domain`)**:
  - **Entities**: Rich domain models (`UserPreferences`, `GlobalPolicy`) containing business invariants.
  - **Value Objects (`src/domain/values`)**: Immutable objects (`QuietHours`, `Preference`) with internal validation logic.
  - **Services**: Domain services for complex logic orchestration (`EvaluationService`).
- **Application Layer (`src/application`)**: DTOs, validation logic, and API versioning.
- **Infrastructure Layer (`src/infrastructure`)**: Persistence schemas and database configuration.
- **Interface Layer (`src/app.controller.ts`)**: NestJS controllers handling HTTP.

## Key Industrial Features
- **API Versioning**: All endpoints are prefixed with `/v1/notifications/`.
- **Value Objects**: Encapsulated validation (e.g., `QuietHours` validates HH:mm format and timezone existence).
- **Graceful Validation**: Uses `class-validator` and `class-transformer` for strict input sanitization.
- **Rich Domain Entities**: Business logic (like idempotency and policy matching) is encapsulated within domain models, not just lean services.

### Key Decisions
- **Luxon for Date/Time**: Used to handle timezones accurately, especially for the "Quiet Hours" requirement.
- **JSONB in PostgreSQL**: User preferences are stored as JSONB to allow flexibility in notification types and channels without frequent schema migrations, while still providing queryability.
- **Idempotency**: Implemented at the service level by merging current state with requested updates.
- **Evaluation Logic**: Logic is centralized in `EvaluationService` to ensure consistency between different notification flows.

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (if running locally without Docker)

### Running with Docker (Recommended)
```bash
docker-compose up --build
```
The API will be available at `http://localhost:3000`.

### Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up environment variables in `.env` (see `.env.example`).
3. Start PostgreSQL and run:
   ```bash
   npm run start:dev
   ```

## API Usage

### 1. Get User Preferences
`GET /users/:id/preferences`

### 2. Update User Preferences
`POST /users/:id/preferences`
```json
{
  "preferences": [
    { "type": "marketing_email", "channel": "email", "enabled": true }
  ],
  "quietHours": {
    "start": "22:00",
    "end": "08:00",
    "timezone": "Europe/Moscow"
  }
}
```

### 3. Evaluate Notification
`POST /evaluate`
```json
 {
  "userId": "user-1",
  "notificationType": "marketing_email",
  "channel": "email",
  "region": "EU",
  "datetime": "2026-05-21T21:30:00Z"
 }
```

## Running Tests
```bash
npm test
```

## Future Improvements (Production Ready)
1. **Migrations**: Replace `synchronize: true` with TypeORM migrations.
2. **Caching**: Add Redis for frequently accessed preferences and global policies.
3. **Audit Log**: Explicit audit table for preference changes instead of just logging.
4. **API Versioning**: Standard `/v1/` prefixing.
5. **Swagger Documentation**: Integrated OpenAI/Swagger UI.
6. **Unit tests for edge cases**: More granular tests for timezone transitions.
7. **Auth**: Integration with identity provider.
