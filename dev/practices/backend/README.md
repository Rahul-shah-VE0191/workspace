# Restaurant Ordering Backend

Backend API for Restaurant Ordering Platform with comprehensive admin control.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB 6.0+
- (Optional) Redis for caching

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
# - Set MONGODB_URI to your MongoDB connection string
# - Set JWT_SECRET and JWT_REFRESH_SECRET to strong random strings
# - Configure Stripe keys if using payments

# Run in development mode
npm run dev

# Build for production
npm run build

# Run in production mode
npm start
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files (database, env)
│   ├── controllers/     # Request handlers
│   │   └── admin/       # Admin-specific controllers
│   ├── middleware/      # Express middleware (auth, validation, error)
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   │   └── admin/       # Admin routes
│   ├── services/        # Business logic (discount engine, inventory, etc.)
│   ├── types/           # TypeScript types and enums
│   ├── utils/           # Utility functions
│   └── server.ts        # Express app entry point
├── .env.example         # Environment variables template
├── package.json
└── tsconfig.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new customer
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile

### Admin - Users
- `GET /api/admin/users` - List users (with filters)
- `GET /api/admin/users/:id` - Get user by ID
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Deactivate user

### Admin - Restaurants
- `GET /api/admin/restaurants` - List restaurants
- `GET /api/admin/restaurants/:id` - Get restaurant by ID
- `POST /api/admin/restaurants` - Create restaurant
- `PUT /api/admin/restaurants/:id` - Update restaurant
- `DELETE /api/admin/restaurants/:id` - Deactivate restaurant

## 🔐 Authentication

The API uses JWT-based authentication with access and refresh tokens:
- **Access Token**: Short-lived (15 minutes), sent in `Authorization: Bearer <token>` header
- **Refresh Token**: Long-lived (7 days), used to obtain new access tokens

## 👥 User Roles

- **SUPER_ADMIN**: Full system access
- **RESTAURANT_ADMIN**: Manage specific restaurants
- **STAFF**: View and update orders
- **KITCHEN_STAFF**: Kitchen operations
- **DELIVERY**: Delivery driver operations
- **CUSTOMER**: Place orders, view history

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test -- --coverage
```

## 🐳 Docker

```bash
# Build Docker image
docker build -t restaurant-ordering-backend .

# Run with Docker Compose
docker-compose up
```

## 📝 Environment Variables

See `.env.example` for all available configuration options.

## 🚧 Development Roadmap

### Phase 1: Foundation ✅
- [x] Project setup
- [x] Database models
- [x] Authentication system
- [x] Basic admin APIs

### Phase 2: Core Features (In Progress)
- [ ] Menu management APIs
- [ ] Discount engine
- [ ] Order management
- [ ] Payment integration

### Phase 3: Advanced Features
- [ ] Real-time order updates
- [ ] Inventory tracking
- [ ] Reporting and analytics
- [ ] File uploads

## 📄 License

MIT
