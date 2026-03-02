# Backend Documentation

## Overview
The backend is built with Node.js and Express.js, providing a RESTful API for the tariff management system.

## Architecture
- **MVC Pattern**: Models, Views (JSON responses), Controllers
- **Middleware-based**: Authentication, validation, error handling
- **MongoDB**: Database with Mongoose ODM
- **JWT Authentication**: Secure token-based authentication

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PATCH /api/auth/update-password` - Update password

### Tariffs
- `GET /api/tariffs` - Get all tariffs (authenticated)
- `GET /api/tariffs/public` - Get public tariffs
- `GET /api/tariffs/:id` - Get specific tariff
- `POST /api/tariffs` - Create new tariff (admin/manager)
- `PATCH /api/tariffs/:id` - Update tariff (admin/manager)
- `DELETE /api/tariffs/:id` - Delete tariff (admin/manager)

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Development

### Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Testing
```bash
npm test
npm run test:watch
npm run test:coverage
```

### Environment Variables
See `.env.example` for all available configuration options.
