# NestJS User Management API

A complete RESTful API built with NestJS, TypeORM, and PostgreSQL, featuring user management, authentication, and authorization.

---

## Features

* Full CRUD operations for user management
* JWT authentication (token-based authentication)
* Role-based authorization (admin and user roles)
* Input validation using class-validator
* PostgreSQL database integration using TypeORM
* Secure password hashing with bcrypt
* Well-structured and maintainable codebase
* Unit test setup using Jest

---

## Tech Stack

| Layer          | Technology            |
| -------------- | --------------------- |
| Framework      | NestJS                |
| Language       | TypeScript            |
| Database       | PostgreSQL            |
| ORM            | TypeORM               |
| Authentication | JWT (JSON Web Tokens) |
| Validation     | class-validator       |
| Testing        | Jest                  |

---

## Prerequisites

* Node.js (v18 or higher)
* PostgreSQL (v12 or higher)
* npm or yarn

---

## Installation

```bash
npm install
```

---

## Environment Variables

```
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=1h
PORT=3000

```

## Running the Application

### Development

```bash
npm run dev
```

### Production

```bash
npm run start:prod
```

The API will be available at:

```
http://localhost:3000
```

---

## Database Setup

1. Create a PostgreSQL database
2. Update `DATABASE_URL` inside `.env` with your connection string
3. Tables will be automatically created at startup (TypeORM synchronize enabled)

---

## Testing

| Test Type     | Command              |
| ------------- | -------------------- |
| Unit tests    | `npm run test`       |
| Watch mode    | `npm run test:watch` |
| Test coverage | `npm run test:cov`   |
| E2E tests     | `npm run test:e2e`   |

---

## API Endpoints

### Authentication

#### Register User

```
POST /users/register
Content-Type: application/json
```

Body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login

```
POST /auth/login
Content-Type: application/json
```

Body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "accessToken": "jwt-token"
}
```

---

### User Management (Protected Endpoints)

Authorization header required:

```
Authorization: Bearer <jwt-token>
```

#### Get all users (Admin only)

```
GET /users
```

#### Get user by ID (Authenticated users)

```
GET /users/:id
```

#### Update user

```
PUT /users/:id
Content-Type: application/json
```

Body:

```json
{
  "email": "newemail@example.com",
  "password": "newpassword123",
  "role": "user"
}
```

#### Delete user (Admin only)

```
DELETE /users/:id
```

---

## Database Schema

### Users Table

| Column    | Type      | Description                 |
| --------- | --------- | --------------------------- |
| id        | UUID      | Primary key                 |
| email     | VARCHAR   | Unique email address        |
| password  | VARCHAR   | Hashed password             |
| role      | VARCHAR   | User role (default: 'user') |
| createdAt | TIMESTAMP | Creation timestamp          |
| updatedAt | TIMESTAMP | Last update timestamp       |

---

## Authorization Roles

| Role  | Permissions                               |
| ----- | ----------------------------------------- |
| user  | Access own profile and update own details |
| admin | Manage all users and delete users         |

---

## Project Structure

```
src/
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── jwt.strategy.ts
│   ├── jwt-auth.guard.ts
│   ├── roles.guard.ts
│   ├── roles.decorator.ts
│   ├── current-user.decorator.ts
│   └── login.dto.ts
├── users/
│   ├── users.controller.ts
│   ├── users.service.ts
│   ├── users.module.ts
│   ├── user.entity.ts
│   └── dto/
│       ├── create-user.dto.ts
│       └── update-user.dto.ts
├── app.module.ts
└── main.ts
```

---

## Error Handling

| Status Code | Meaning                                 |
| ----------- | --------------------------------------- |
| 200         | OK                                      |
| 201         | Created                                 |
| 400         | Bad Request (validation errors)         |
| 401         | Unauthorized (invalid or missing token) |
| 403         | Forbidden (insufficient permissions)    |
| 409         | Conflict (duplicate email)              |
| 500         | Internal Server Error                   |

---

## GitHub Repository

```
https://github.com/sargunesh25/Nest_Assessment
```

---

## License

This project is licensed under the MIT License.

---

## Author

Built using the NestJS framework
