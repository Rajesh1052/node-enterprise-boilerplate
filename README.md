# node-enterprise-boilerplate

A production-ready, feature-rich Node.js backend application built with an enterprise-grade modular architecture. It is designed to be highly scalable, secure, and maintainable, offering robust database integration, background task processing, and advanced security middlewares.

## Features

- **Modern Stack**: Node.js, Express.js (v5+).
- **Multi-Database Support**: Connects seamlessly with **MySQL**, **MongoDB** (Native Driver), and **Redis**.
- **Background Jobs**: Built-in queue management and background job processing using **BullMQ**.
- **Security**: Hardened with Helmet, Express Mongo Sanitize, HPP (HTTP Parameter Pollution prevention), CORS, and Rate Limiting.
- **Validation**: Strict request payload validation using **Zod**.
- **Logging & Monitoring**: High-performance structured logging using **Pino** and Prometheus metrics endpoint (`/metrics`) out of the box.
- **Authentication**: JWT-based authentication system with modular user routes.
- **Developer Experience**: Configured with ESLint, Prettier, Nodemon, and Swagger for API Documentation.
- **Deployment Ready**: Fully containerized with Docker, Docker Compose, and optimized for PM2 (`ecosystem.config.cjs`).

---

## Project Structure

This project follows a highly scalable modular folder architecture:

```
├── .env.example            # Example environment variables
├── docker-compose.yml      # Docker compose configuration for databases & app
├── Dockerfile              # Production-ready Docker build instructions
├── package.json            # App dependencies and scripts
└── src/                    # Source Code
    ├── app.js              # Express app setup, middlewares, and route injection
    ├── server.js           # Server entry point and database connection initialization
    ├── config/             # Centralized environment variable validation (Zod)
    ├── database/           # Connection logic for MySQL, MongoDB, and Redis
    ├── jobs/               # Background job workers (BullMQ)
    ├── middlewares/        # Global middlewares (Security, Rate limiting, Error Handling)
    ├── modules/            # Feature-based modular code (e.g., Auth, Users)
    │   ├── auth/           # Auth controllers, routes, and services
    │   └── users/          # User controllers, routes, and services
    ├── queues/             # BullMQ queue definitions
    └── utils/              # Utility functions, Custom Errors, Pino Logger
```

---

## Prerequisites

- Node.js (v18+ recommended)
- MySQL, MongoDB, and Redis (or Docker to run them via containers)

## Environment Configuration

1. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update the environment variables in `.env` to match your local setup.

> **Note**: The app supports a dynamic `ENABLE_REDIS` flag in the `.env` file. If you do not have Redis installed locally, you can set `ENABLE_REDIS=false` and the app will gracefully bypass Redis connections and background workers.

---

## How to Run

### Option 1: Local Development (Without Docker)

If you have MySQL, MongoDB, and Redis installed directly on your machine:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

### Option 2: Hybrid Local Development (Databases in Docker)

If you want to run the Node.js application locally but don't want to install the databases on your host OS:

1. Spin up the databases using Docker Compose:
   ```bash
   docker-compose up -d mysql mongodb redis
   ```
2. Start your local Node server:
   ```bash
   npm run dev
   ```

### Option 3: Full Docker Environment

To run the entire application (Node app + all databases) inside Docker:

```bash
docker-compose up --build
```

---

## API Endpoints

- **Health Check**: `GET /health` - Check if the server is running.
- **Metrics**: `GET /metrics` - Prometheus metrics for monitoring.
- **API Docs**: `GET /api-docs` - Swagger UI documentation.
- **Auth**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`
- **Users**: `GET /api/v1/users/:id`, `PATCH /api/v1/users/:id`

## Scripts

- `npm run dev`: Starts the application in development mode using Nodemon.
- `npm start`: Starts the application for production.
- `npm run lint`: Runs ESLint to check for code issues.
- `npm run format`: Runs Prettier to format the codebase.
- `npm test`: Runs the Jest test suite.
