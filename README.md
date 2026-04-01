# Virtual Event Management Platform Backend

RESTful backend for user authentication, event scheduling, and participant management using Node.js, Express, MongoDB, bcrypt, JWT, Nodemailer, and Joi validation.

## Features

- Secure registration/login with hashed passwords (`bcryptjs`) and JWT-based auth.
- Role-aware user profiles (`organizer`, `attendee`).
- Event CRUD restricted to organizers.
- Event participant registration/unregistration.
- View logged-in user registrations.
- Async email notification on successful event registration.
- **Strict request validation with Joi** for all API endpoints.
- Centralized error handling and clean folder structure.

## Project Structure

```text
src/
  app.js
  server.js
  config/
    db.js
    env.js
  controllers/
    authController.js
    eventController.js
  middlewares/
    authMiddleware.js
    validationMiddleware.js
  models/
    User.js
    Event.js
  routes/
    authRoutes.js
    eventRoutes.js
  services/
    emailService.js
  utils/
    ApiError.js
    asyncHandler.js
  validations/
    schemas.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Start MongoDB locally (or use a cloud URI), then run:

```bash
npm run dev
```

## API Endpoints

### Auth

- `POST /register`
- `POST /login`

### Events

- `GET /events` (authenticated)
- `GET /events/:id` (authenticated)
- `POST /events` (organizer only)
- `PUT /events/:id` (organizer + event owner)
- `DELETE /events/:id` (organizer + event owner)
- `POST /events/:id/register` (authenticated)
- `DELETE /events/:id/register` (authenticated)
- `GET /events/me/registrations` (authenticated)

## Sample Auth Header

```text
Authorization: Bearer <JWT_TOKEN>
```

## API Contract

All responses follow a standardized contract.

### Success Response Shape

```json
{
  "success": true,
  "code": "SOME_SUCCESS_CODE",
  "message": "Human readable message",
  "data": {}
}
```

### Error Response Shape

```json
{
  "success": false,
  "code": "SOME_ERROR_CODE",
  "message": "Human readable error",
  "details": []
}
```

`details` is optional and primarily used for validation errors.

### Success Codes

- `USER_REGISTERED`
- `LOGIN_SUCCESS`
- `EVENTS_FETCHED`
- `MY_REGISTRATIONS_FETCHED`
- `EVENT_FETCHED`
- `EVENT_CREATED`
- `EVENT_UPDATED`
- `EVENT_DELETED`
- `EVENT_REGISTRATION_SUCCESS`
- `EVENT_UNREGISTRATION_SUCCESS`

### Error Codes

s

- `VALIDATION_ERROR`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `ROUTE_NOT_FOUND`
- `CONFLICT`
- `RESPONSE_VALIDATION_ERROR`
- `INTERNAL_ERROR`

### Endpoint To Code Mapping

| Endpoint                       | Success Code                   | Common Error Codes                                                       |
| ------------------------------ | ------------------------------ | ------------------------------------------------------------------------ |
| `POST /register`               | `USER_REGISTERED`              | `VALIDATION_ERROR`, `CONFLICT`                                           |
| `POST /login`                  | `LOGIN_SUCCESS`                | `VALIDATION_ERROR`, `UNAUTHORIZED`                                       |
| `GET /events`                  | `EVENTS_FETCHED`               | `UNAUTHORIZED`                                                           |
| `GET /events/me/registrations` | `MY_REGISTRATIONS_FETCHED`     | `UNAUTHORIZED`                                                           |
| `GET /events/:id`              | `EVENT_FETCHED`                | `UNAUTHORIZED`, `VALIDATION_ERROR`, `NOT_FOUND`                          |
| `POST /events`                 | `EVENT_CREATED`                | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`                          |
| `PUT /events/:id`              | `EVENT_UPDATED`                | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`             |
| `DELETE /events/:id`           | `EVENT_DELETED`                | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`             |
| `POST /events/:id/register`    | `EVENT_REGISTRATION_SUCCESS`   | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT` |
| `DELETE /events/:id/register`  | `EVENT_UNREGISTRATION_SUCCESS` | `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`             |

Note:- Any unknown route returns `ROUTE_NOT_FOUND`. Unexpected server/runtime issues return `INTERNAL_ERROR`.

## Notes

- All API requests are validated with **Joi schemas** before reaching controllers.
- Email sending works when SMTP values are configured.
- If SMTP is not configured, registration succeeds and email is skipped safely.
