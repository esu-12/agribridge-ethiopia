# AgriBridge Ethiopia

**A digital agriculture platform connecting farmers, buyers, cooperatives, agricultural experts, and service providers across Ethiopia.**

AgriBridge Ethiopia is a modular backend API built with NestJS and TypeScript. It provides agricultural marketplace services, farm management, market information, agricultural recommendations, community announcements, logistics, notifications, and AI-assisted agricultural support.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Core Features](#core-features)
3. [Technology Stack](#technology-stack)
4. [Architecture](#architecture)
5. [Getting Started](#getting-started)
6. [Environment Configuration](#environment-configuration)
7. [Running the Application](#running-the-application)
8. [API Documentation](#api-documentation)
9. [Authentication and Authorization](#authentication-and-authorization)
10. [Real-Time Notifications](#real-time-notifications)
11. [File Uploads](#file-uploads)
12. [AI Integration](#ai-integration)
13. [Security Measures](#security-measures)
14. [Testing](#testing)
15. [Deployment](#deployment)
16. [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)

---

## Project Overview

Agriculture plays an important role in Ethiopia's economy, but farmers and agricultural stakeholders can face challenges accessing reliable market information, agricultural expertise, transportation, and digital services.

AgriBridge aims to address these challenges through a centralized backend platform.

The API supports different user roles, including:

- Farmers
- Buyers
- Cooperatives
- Agricultural experts
- Extension workers
- Transport providers
- Regional administrators
- National administrators

The system is designed using NestJS modules to keep business responsibilities organized, maintainable, and extensible.

## Core Features

### User Management and Authentication

- User registration and login.
- JWT-based authentication.
- Access and refresh tokens.
- Refresh-token rotation.
- Argon2id password hashing.
- Role-based access control.
- User profile management.

### Farmer and Farm Management

- Farmer profiles.
- Farm information management.
- Agricultural location information.

### Agricultural Marketplace

- Agricultural product listings.
- Marketplace orders.
- Buyer and seller workflows.

### Market Information

- Agricultural market prices.
- Market information for agricultural products.

### Agricultural Support

- Crop reports for disease and pest information.
- Crop recommendations and decision support.
- Weather intelligence and agricultural advisories.
- Agricultural input management.
- Extension services.

### Community Services

- Community announcements.
- Agricultural alerts.
- Weather advisories.
- Disease outbreak announcements.
- Region- and zone-based targeting.

### Logistics and Cooperatives

- Transport provider management.
- Delivery requests.
- Cooperative management and memberships.

### Notifications

- User notifications.
- Read and unread notification management.
- Real-time notification delivery through WebSockets.

### AI Agricultural Assistant

- AI-assisted agricultural questions.
- Configurable mock and OpenAI providers.
- Request timeout and provider failure handling.

### Image Uploads

- Authenticated image uploads.
- Image format verification and processing.
- Image resizing and WebP conversion.
- File size restrictions.

### Analytics

- Agricultural platform analytics and reporting.

---

## Technology Stack

| Technology         | Purpose                              |
| ------------------ | ------------------------------------ |
| NestJS             | Backend application framework        |
| TypeScript         | Application development              |
| Node.js            | Runtime environment                  |
| PostgreSQL         | Relational database                  |
| Neon               | Hosted PostgreSQL database           |
| TypeORM            | Database object-relational mapping   |
| JWT                | Authentication                       |
| Passport           | Authentication strategy integration  |
| Argon2id           | Password and refresh-token hashing   |
| Socket.IO          | Real-time communication              |
| Sharp              | Image processing                     |
| OpenAI integration | AI-assisted functionality            |
| class-validator    | DTO validation                       |
| class-transformer  | Request transformation               |
| Joi                | Environment configuration validation |
| Helmet             | HTTP security headers                |
| NestJS Throttler   | Rate limiting                        |
| Swagger            | API documentation                    |
| Jest               | Automated testing                    |
| Supertest          | HTTP end-to-end testing              |
| Oxlint             | Code linting                         |

---

## Architecture

AgriBridge follows a modular NestJS architecture.

Each feature is organized into modules with controllers, services, DTOs, entities, and providers where appropriate.

### Main Feature Modules

- `auth` – Authentication and token management.
- `users` – User accounts and roles.
- `farmers` – Farmer profiles and farms.
- `marketplace` – Product listings and marketplace operations.
- `market-prices` – Agricultural market prices.
- `crop-reports` – Crop disease and pest reports.
- `crop-recommendations` – Agricultural recommendations.
- `weather` – Weather intelligence and advisories.
- `agricultural-inputs` – Agricultural input services.
- `extension-services` – Agricultural extension support.
- `community` – Community announcements and alerts.
- `cooperatives` – Cooperative management.
- `transport` – Transport and delivery services.
- `notifications` – Notification management and WebSockets.
- `ai-assistant` – AI assistant and provider integration.
- `uploads` – Image upload and processing.
- `analytics` – Platform analytics.

### Common Infrastructure

The application also uses shared infrastructure components:

- Request ID middleware.
- Logging interceptor.
- Global HTTP exception filter.
- JWT authentication guard.
- Role authorization guard.
- Global request validation.

---

## Getting Started

### Prerequisites

Install the following:

- Node.js (compatible with the installed NestJS and TypeScript dependencies).
- npm.
- PostgreSQL database or a Neon PostgreSQL database.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/esu-12/agribridge-ethiopia.git
```

### 2. Enter the API Directory

```bash
cd agribridge-ethiopia/agri-bridge-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

On Windows Git Bash, the same command works.

Open `.env` and configure the required values.

Never commit your `.env` file or expose database credentials, JWT secrets, or API keys.

### 5. Configure the Database

Create a PostgreSQL database or a Neon project.

Set the database connection string in `DATABASE_URL`.

Ensure the database is reachable before starting the API.

### 6. Start the Application

```bash
npm run start:dev
```

The application uses port `3000` by default unless another port is configured.

---

## Environment Configuration

The application validates its environment variables using Joi.

Configure the following values in `.env`:

| Variable                 | Description                        |
| ------------------------ | ---------------------------------- |
| `NODE_ENV`               | Application environment            |
| `PORT`                   | API server port                    |
| `DATABASE_URL`           | PostgreSQL connection string       |
| `JWT_ACCESS_SECRET`      | Secret used for access tokens      |
| `JWT_REFRESH_SECRET`     | Secret used for refresh tokens     |
| `JWT_ACCESS_EXPIRES_IN`  | Access-token expiration            |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token expiration           |
| `FRONTEND_URL`           | Allowed frontend origin            |
| `AI_PROVIDER`            | AI provider: `mock` or `openai`    |
| `OPENAI_API_KEY`         | OpenAI API key when using OpenAI   |
| `OPENAI_MODEL`           | OpenAI model configuration         |
| `OPENAI_TIMEOUT_MS`      | AI request timeout in milliseconds |

### Example Configuration

Use the following as a template. Replace the placeholders with your own values.

```env
NODE_ENV=development
PORT=3000

DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require

JWT_ACCESS_SECRET=replace_with_a_secure_random_secret_at_least_32_characters
JWT_REFRESH_SECRET=replace_with_another_secure_random_secret_at_least_32_characters

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:3000

AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=your_configured_model
OPENAI_TIMEOUT_MS=20000
```

**Important:**

- Generate separate, strong secrets for access and refresh tokens.
- Do not use the example secrets in production.
- `OPENAI_API_KEY` is required when `AI_PROVIDER=openai`.
- Keep `.env` private and use environment variables in production.

Refer to `.env.example` for the authoritative configuration template.

---

## Running the Application

### Development Mode

```bash
npm run start:dev
```

### Standard Mode

```bash
npm run start
```

### Production Mode

Build the application:

```bash
npm run build
```

Start the compiled application:

```bash
npm run start:prod
```

---

## API Documentation

The API uses the global prefix:

```text
/api/v1
```

Swagger documentation is available in non-production environments at:

```text
http://localhost:3000/api/v1/docs
```

Swagger provides interactive API documentation, request schemas, response information, and Bearer authentication support.

### API Feature Groups

| Feature group        | Responsibility                                |
| -------------------- | --------------------------------------------- |
| Authentication       | Registration, login, refresh, logout, profile |
| Users                | User account management                       |
| Farmers              | Farmer profiles and farms                     |
| Marketplace          | Agricultural product listings                 |
| Orders               | Marketplace order operations                  |
| Market Prices        | Agricultural price information                |
| Crop Reports         | Disease and pest reporting                    |
| Crop Recommendations | Agricultural decision support                 |
| Weather              | Weather intelligence and advisories           |
| Agricultural Inputs  | Agricultural input management                 |
| Extension Services   | Agricultural extension support                |
| Community            | Announcements and alerts                      |
| Cooperatives         | Cooperative operations                        |
| Transport            | Logistics and delivery                        |
| Notifications        | Notification management                       |
| Uploads              | Image upload and retrieval                    |
| AI Assistant         | AI-assisted agricultural support              |
| Analytics            | Platform analytics                            |

For exact endpoint paths, HTTP methods, parameters, and response schemas, use the Swagger documentation generated from the controllers.

Swagger is intentionally disabled when `NODE_ENV=production`.

---

## Authentication and Authorization

AgriBridge uses JWT authentication with access and refresh tokens.

### Authentication Flow

1. A user registers an account.
2. The user logs in with an email and password.
3. The server verifies the password hash.
4. The server issues an access token and refresh token.
5. Protected routes require a valid Bearer access token.
6. Refresh requests validate the refresh token and rotate it.
7. Logout revokes the stored refresh token.

### Password Security

Passwords are hashed using Argon2id before being stored.

Plain-text passwords are never stored in the database.

Refresh tokens are also hashed before being stored.

### Role-Based Authorization

The application supports the following roles:

- `FARMER`
- `BUYER`
- `COOPERATIVE`
- `AGRICULTURAL_EXPERT`
- `EXTENSION_WORKER`
- `TRANSPORT_PROVIDER`
- `REGIONAL_ADMIN`
- `NATIONAL_ADMIN`

Role guards restrict access to protected operations based on the authenticated user's assigned roles.

User roles are retrieved from the database during JWT authentication.

---

## Real-Time Notifications

AgriBridge uses Socket.IO through NestJS WebSocket Gateway integration.

The notification namespace is:

```text
/notifications
```

The gateway supports authenticated connections using JWT credentials.

Real-time notifications allow the platform to communicate relevant updates to users without requiring them to repeatedly refresh the application.

---

## File Uploads

The upload module uses Multer and Sharp.

Security and processing measures include:

- Maximum upload size of 5 MiB.
- Memory-based upload handling.
- Image decoding and format verification.
- Supported source formats: JPEG, PNG, and WebP.
- Image dimension and pixel limits.
- Image resizing.
- WebP output conversion.
- UUID-based generated filenames.
- Protected image upload and retrieval routes.

Uploaded images are processed before being saved.

---

## AI Integration

The AI assistant uses a provider-based architecture.

Two provider configurations are supported:

### Mock Provider

Used for development and testing without an external AI API.

### OpenAI Provider

Provides integration with an external AI service.

The integration includes:

- Configurable provider selection.
- Configurable model.
- Request timeout.
- Error handling.
- Provider failure handling.

AI-generated agricultural information should be treated as decision-support information and not as a substitute for professional agricultural advice.

---

## Security Measures

Security is implemented across several application layers.

| Threat                           | Mitigation                                                   |
| -------------------------------- | ------------------------------------------------------------ |
| Unauthorized access              | JWT authentication guards                                    |
| Privilege escalation             | Role-based authorization                                     |
| Password exposure                | Argon2id password hashing                                    |
| Refresh-token theft              | Hashed refresh-token storage and rotation                    |
| Invalid request data             | DTO validation                                               |
| Unexpected request properties    | Validation whitelist and rejection of non-whitelisted fields |
| Excessive requests               | Rate limiting                                                |
| Common HTTP vulnerabilities      | Helmet security headers                                      |
| Unauthorized frontend origins    | Configured CORS policy                                       |
| Sensitive configuration exposure | Environment variables                                        |
| Malicious image uploads          | Sharp image decoding and format validation                   |
| Path traversal                   | UUID-based image identifiers and resolved-path validation    |
| Unhandled application errors     | Global exception filter                                      |
| Request traceability             | Request ID middleware and structured request logging         |
| AI provider failure              | Timeout and error handling                                   |

### Additional Security Practices

- Swagger is disabled in production.
- Access tokens have configurable expiration.
- Refresh tokens have configurable expiration.
- JWT verification enforces the configured signing algorithm.
- Secrets are validated during application startup.
- `.env` is excluded from Git.

---

## Testing

AgriBridge uses Jest and Supertest for automated testing.

### Unit Tests

Run:

```bash
npm run test
```

Run tests in a single process:

```bash
npm run test -- --runIn
```

## API Endpoint Reference

All REST endpoints use the `/api/v1` prefix.

### Authentication

| Method | Endpoint                | Access        |
| ------ | ----------------------- | ------------- |
| POST   | `/api/v1/auth/register` | Public        |
| POST   | `/api/v1/auth/login`    | Public        |
| POST   | `/api/v1/auth/refresh`  | Public        |
| POST   | `/api/v1/auth/logout`   | Public        |
| GET    | `/api/v1/auth/me`       | Authenticated |

### Farmer Profiles and Farms

All endpoints require the `FARMER` role.

| Method | Endpoint                                | Access |
| ------ | --------------------------------------- | ------ |
| POST   | `/api/v1/farmers/profile`               | FARMER |
| GET    | `/api/v1/farmers/profile`               | FARMER |
| POST   | `/api/v1/farmers/profile/farms`         | FARMER |
| GET    | `/api/v1/farmers/profile/farms`         | FARMER |
| PATCH  | `/api/v1/farmers/profile/farms/:farmId` | FARMER |
| DELETE | `/api/v1/farmers/profile/farms/:farmId` | FARMER |

### Marketplace Products

| Method | Endpoint                           | Access              |
| ------ | ---------------------------------- | ------------------- |
| GET    | `/api/v1/marketplace/products`     | Public              |
| POST   | `/api/v1/marketplace/products`     | FARMER, COOPERATIVE |
| GET    | `/api/v1/marketplace/products/my`  | FARMER, COOPERATIVE |
| GET    | `/api/v1/marketplace/products/:id` | Public              |
| PATCH  | `/api/v1/marketplace/products/:id` | FARMER, COOPERATIVE |
| DELETE | `/api/v1/marketplace/products/:id` | FARMER, COOPERATIVE |

### Marketplace Orders

| Method | Endpoint                                | Access              |
| ------ | --------------------------------------- | ------------------- |
| POST   | `/api/v1/marketplace/orders`            | BUYER               |
| GET    | `/api/v1/marketplace/orders/purchases`  | BUYER               |
| GET    | `/api/v1/marketplace/orders/sales`      | FARMER, COOPERATIVE |
| GET    | `/api/v1/marketplace/orders/:id`        | BUYER               |
| PATCH  | `/api/v1/marketplace/orders/:id/status` | FARMER, COOPERATIVE |

### Market Prices

| Method | Endpoint                    | Access                                                                |
| ------ | --------------------------- | --------------------------------------------------------------------- |
| GET    | `/api/v1/market-prices`     | Public                                                                |
| GET    | `/api/v1/market-prices/:id` | Public                                                                |
| POST   | `/api/v1/market-prices`     | REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, EXTENSION_WORKER |
| PATCH  | `/api/v1/market-prices/:id` | REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, EXTENSION_WORKER |
| DELETE | `/api/v1/market-prices/:id` | REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, EXTENSION_WORKER |

### Agricultural Inputs

| Method | Endpoint                                 | Access              |
| ------ | ---------------------------------------- | ------------------- |
| GET    | `/api/v1/agricultural-inputs`            | Public              |
| GET    | `/api/v1/agricultural-inputs/my`         | FARMER, COOPERATIVE |
| GET    | `/api/v1/agricultural-inputs/:id`        | Public              |
| POST   | `/api/v1/agricultural-inputs`            | FARMER, COOPERATIVE |
| PATCH  | `/api/v1/agricultural-inputs/:id`        | FARMER, COOPERATIVE |
| PATCH  | `/api/v1/agricultural-inputs/:id/status` | FARMER, COOPERATIVE |
| DELETE | `/api/v1/agricultural-inputs/:id`        | FARMER, COOPERATIVE |

### Crop Reports

| Method | Endpoint                          | Access                                                                |
| ------ | --------------------------------- | --------------------------------------------------------------------- |
| POST   | `/api/v1/crop-reports`            | FARMER                                                                |
| GET    | `/api/v1/crop-reports/my`         | FARMER                                                                |
| GET    | `/api/v1/crop-reports`            | AGRICULTURAL_EXPERT, EXTENSION_WORKER, REGIONAL_ADMIN, NATIONAL_ADMIN |
| GET    | `/api/v1/crop-reports/:id`        | AGRICULTURAL_EXPERT, EXTENSION_WORKER, REGIONAL_ADMIN, NATIONAL_ADMIN |
| PATCH  | `/api/v1/crop-reports/:id/review` | AGRICULTURAL_EXPERT, EXTENSION_WORKER, REGIONAL_ADMIN, NATIONAL_ADMIN |

### Crop Recommendations

| Method | Endpoint                                 | Access |
| ------ | ---------------------------------------- | ------ |
| GET    | `/api/v1/crop-recommendations/crops`     | Public |
| GET    | `/api/v1/crop-recommendations/crops/:id` | Public |
| POST   | `/api/v1/crop-recommendations/analyze`   | FARMER |

### Extension Services

| Method | Endpoint                                          | Access                                                                |
| ------ | ------------------------------------------------- | --------------------------------------------------------------------- |
| POST   | `/api/v1/extension-services/requests`             | FARMER                                                                |
| GET    | `/api/v1/extension-services/requests/my`          | FARMER                                                                |
| GET    | `/api/v1/extension-services/requests`             | AGRICULTURAL_EXPERT, EXTENSION_WORKER, REGIONAL_ADMIN, NATIONAL_ADMIN |
| PATCH  | `/api/v1/extension-services/requests/:id/assign`  | AGRICULTURAL_EXPERT, EXTENSION_WORKER                                 |
| PATCH  | `/api/v1/extension-services/requests/:id/respond` | AGRICULTURAL_EXPERT, EXTENSION_WORKER                                 |
| PATCH  | `/api/v1/extension-services/requests/:id/close`   | FARMER                                                                |

### Cooperatives

| Method | Endpoint                                      | Access        |
| ------ | --------------------------------------------- | ------------- |
| POST   | `/api/v1/cooperatives`                        | COOPERATIVE   |
| GET    | `/api/v1/cooperatives`                        | Authenticated |
| GET    | `/api/v1/cooperatives/my`                     | COOPERATIVE   |
| GET    | `/api/v1/cooperatives/memberships/my`         | FARMER        |
| POST   | `/api/v1/cooperatives/memberships`            | FARMER        |
| PATCH  | `/api/v1/cooperatives/memberships/:id/leave`  | FARMER        |
| GET    | `/api/v1/cooperatives/:id/memberships`        | COOPERATIVE   |
| PATCH  | `/api/v1/cooperatives/memberships/:id/review` | COOPERATIVE   |
| GET    | `/api/v1/cooperatives/:id`                    | Authenticated |
| PATCH  | `/api/v1/cooperatives/:id`                    | COOPERATIVE   |

### Transport and Logistics

| Method | Endpoint                                          | Access              |
| ------ | ------------------------------------------------- | ------------------- |
| POST   | `/api/v1/transport/providers`                     | TRANSPORT_PROVIDER  |
| GET    | `/api/v1/transport/providers/my`                  | TRANSPORT_PROVIDER  |
| GET    | `/api/v1/transport/providers/available`           | Public              |
| PATCH  | `/api/v1/transport/providers/my`                  | TRANSPORT_PROVIDER  |
| PATCH  | `/api/v1/transport/providers/my/availability`     | TRANSPORT_PROVIDER  |
| POST   | `/api/v1/transport/providers/requests`            | FARMER, COOPERATIVE |
| GET    | `/api/v1/transport/providers/requests/my`         | FARMER, COOPERATIVE |
| GET    | `/api/v1/transport/providers/requests/available`  | TRANSPORT_PROVIDER  |
| GET    | `/api/v1/transport/providers/requests/assigned`   | TRANSPORT_PROVIDER  |
| PATCH  | `/api/v1/transport/providers/requests/:id/status` | TRANSPORT_PROVIDER  |
| PATCH  | `/api/v1/transport/providers/requests/:id/cancel` | FARMER, COOPERATIVE |

### Weather Intelligence

| Method | Endpoint                             | Access                                                                |
| ------ | ------------------------------------ | --------------------------------------------------------------------- |
| GET    | `/api/v1/weather/forecast`           | Public                                                                |
| GET    | `/api/v1/weather/advisories`         | Public                                                                |
| POST   | `/api/v1/weather/advisories/publish` | REGIONAL_ADMIN, NATIONAL_ADMIN, AGRICULTURAL_EXPERT, EXTENSION_WORKER |

### Community Announcements

| Method | Endpoint                                      | Access                     |
| ------ | --------------------------------------------- | -------------------------- |
| GET    | `/api/v1/community/announcements`             | Public                     |
| POST   | `/api/v1/community/announcements`             | Announcement creator roles |
| GET    | `/api/v1/community/announcements/my`          | Announcement creator roles |
| PATCH  | `/api/v1/community/announcements/:id`         | Announcement creator roles |
| PATCH  | `/api/v1/community/announcements/:id/publish` | Announcement creator roles |
| PATCH  | `/api/v1/community/announcements/:id/archive` | Announcement creator roles |

Announcement creator roles:
`REGIONAL_ADMIN`, `NATIONAL_ADMIN`, `AGRICULTURAL_EXPERT`, `EXTENSION_WORKER`, `COOPERATIVE`.

### Notifications

| Method | Endpoint                             | Access                         |
| ------ | ------------------------------------ | ------------------------------ |
| POST   | `/api/v1/notifications`              | REGIONAL_ADMIN, NATIONAL_ADMIN |
| GET    | `/api/v1/notifications/my`           | Authenticated                  |
| GET    | `/api/v1/notifications/unread-count` | Authenticated                  |
| PATCH  | `/api/v1/notifications/read-all`     | Authenticated                  |
| PATCH  | `/api/v1/notifications/:id/read`     | Authenticated                  |
| DELETE | `/api/v1/notifications/:id`          | Authenticated                  |

### AI Assistant

All endpoints require the `FARMER` role.

| Method | Endpoint                                 | Access |
| ------ | ---------------------------------------- | ------ |
| POST   | `/api/v1/ai-assistant/ask`               | FARMER |
| GET    | `/api/v1/ai-assistant/conversations`     | FARMER |
| GET    | `/api/v1/ai-assistant/conversations/:id` | FARMER |

### Analytics

All endpoints require the `NATIONAL_ADMIN` role.

| Method | Endpoint                                    | Access         |
| ------ | ------------------------------------------- | -------------- |
| GET    | `/api/v1/analytics/overview`                | NATIONAL_ADMIN |
| GET    | `/api/v1/analytics/orders`                  | NATIONAL_ADMIN |
| GET    | `/api/v1/analytics/crop-reports`            | NATIONAL_ADMIN |
| GET    | `/api/v1/analytics/cooperative-memberships` | NATIONAL_ADMIN |

### Image Uploads

| Method | Endpoint                    | Access        |
| ------ | --------------------------- | ------------- |
| POST   | `/api/v1/uploads/image`     | Authenticated |
| GET    | `/api/v1/uploads/:filename` | Authenticated |

### General

| Method | Endpoint  | Access        |
| ------ | --------- | ------------- |
| GET    | `/api/v1` | Authenticated |

### API Documentation

Swagger UI is available at:

`/api/v1/docs`

Swagger is disabled in production.

### Authentication Notes

- Protected endpoints require a valid JWT access token in the `Authorization: Bearer <token>` header.
- Public endpoints do not require authentication.
- Role-restricted endpoints require one of the specified user roles.
- Endpoints marked `Authenticated` require a valid token but do not declare a specific role restriction.
- Resource ownership and business rules may impose additional restrictions beyond the role requirements listed above.
