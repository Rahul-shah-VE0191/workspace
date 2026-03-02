# Vitraya Tariff Management System

A complete MEAN stack application for managing tariff structures and calculations with **separate frontend and backend repositories** for better development workflow and deployment flexibility.

## 🏗️ Monorepo Architecture

This project follows a **monorepo structure** with separate `frontend` and `backend` directories, each with their own:
- ✅ Independent `package.json` and dependencies
- ✅ Separate `node_modules` directories
- ✅ Individual development workflows
- ✅ Isolated build processes
- ✅ Independent deployment capabilities

## 🚀 Features

### Backend (Node.js + Express + MongoDB)
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Admin panel for managing users and roles
- **Tariff Management**: Create, update, approve and manage tariff structures
- **Tiered Pricing**: Support for complex tiered pricing models
- **Tax Calculations**: Built-in tax and additional charges calculation
- **API Security**: Rate limiting, CORS, helmet, input validation
- **Database**: MongoDB with Mongoose ODM
- **Testing**: Jest test framework setup
- **Documentation**: Comprehensive API documentation

### Frontend (Angular 17)
- **Modern Angular**: Standalone components, signals, and latest features
- **Material Design**: Angular Material UI components
- **Responsive Design**: Mobile-first responsive layout
- **State Management**: RxJS for reactive programming
- **Authentication Guards**: Route protection and role-based access
- **Form Validation**: Reactive forms with validation
- **PWA Ready**: Service worker configuration
- **TypeScript**: Full TypeScript support with strict mode

## 📁 Project Structure

```
vitrayaTariff/                       # Root monorepo
├── backend/                         # Backend (Node.js + Express)
│   ├── config/                      # Configuration files
│   │   └── database.js             # MongoDB connection
│   ├── controllers/                 # Route controllers
│   │   ├── authController.js       # Authentication logic
│   │   ├── tariffController.js     # Tariff management
│   │   └── userController.js       # User management
│   ├── middleware/                  # Custom middleware
│   │   ├── auth.js                 # JWT authentication
│   │   └── errorHandler.js         # Global error handling
│   ├── models/                      # Mongoose schemas
│   │   ├── User.js                 # User model
│   │   └── Tariff.js               # Tariff model
│   ├── routes/                      # API routes
│   │   ├── auth.js                 # Authentication routes
│   │   ├── tariff.js               # Tariff routes
│   │   └── user.js                 # User routes
│   ├── services/                    # Business logic services
│   ├── utils/                       # Utility functions
│   │   ├── appError.js             # Custom error class
│   │   ├── catchAsync.js           # Async error handler
│   │   └── apiFeatures.js          # API query features
│   ├── tests/                       # Test files
│   ├── .env                         # Backend environment variables
│   ├── .env.example                 # Backend environment template
│   ├── package.json                 # Backend dependencies
│   └── app.js                       # Main application file
├── frontend/                        # Frontend (Angular)
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/               # Core module (services, guards)
│   │   │   ├── shared/             # Shared components and utilities
│   │   │   ├── features/           # Feature modules
│   │   │   ├── app.component.ts    # Root component
│   │   │   └── app.config.ts       # App configuration
│   │   ├── environments/           # Environment configurations
│   │   └── assets/                 # Static assets
│   ├── angular.json                # Angular CLI configuration
│   ├── package.json                # Frontend dependencies
│   ├── proxy.conf.json             # Dev proxy configuration
│   └── tsconfig.json               # TypeScript configuration
├── .env.example                    # Root environment template
├── .gitignore                      # Git ignore rules
├── package.json                    # Root package.json (monorepo)
└── README.md                       # Project documentation
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 16+
- **Framework**: Express.js 4.x
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator
- **Testing**: Jest + Supertest
- **Documentation**: JSDoc

### Frontend
- **Framework**: Angular 17
- **UI Library**: Angular Material
- **Language**: TypeScript 5.x
- **Styling**: SCSS + Angular Material Theming
- **HTTP Client**: Angular HttpClient
- **Routing**: Angular Router
- **Forms**: Angular Reactive Forms
- **Testing**: Jasmine + Karma

### Development Tools
- **Process Management**: Concurrently
- **Code Quality**: ESLint + Prettier
- **Version Control**: Git
- **Package Manager**: npm

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 5.0+

### Setup and Installation
```bash
# 1. Clone the repository
git clone <repository-url>
cd vitrayaTariff

# 2. Install all dependencies
npm run setup

# 3. Configure backend environment
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and other settings

# 4. Start MongoDB
sudo systemctl start mongod
# OR with Docker: docker run -d -p 27017:27017 --name mongodb mongo:5.0

# 5. Start development environment
npm run dev
```

### Access Points
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/update-password` - Update password

### Tariffs
- `GET /api/tariffs` - Get all tariffs (authenticated)
- `GET /api/tariffs/public` - Get public tariffs
- `GET /api/tariffs/:id` - Get tariff by ID
- `POST /api/tariffs` - Create tariff (admin/manager)
- `PATCH /api/tariffs/:id` - Update tariff (admin/manager)
- `DELETE /api/tariffs/:id` - Delete tariff (admin/manager)
- `GET /api/tariffs/calculate` - Calculate tariff cost

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/vitrayaTariff
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=90d
CLIENT_URL=http://localhost:4200
```

### Database Schema
The application uses MongoDB with the following main collections:
- **users**: User accounts and authentication
- **tariffs**: Tariff structures and pricing

## 🧪 Testing

```bash
# Run all tests (backend + frontend)
npm test

# Run backend tests only
npm run backend:test

# Run frontend tests only  
npm run frontend:test

# Run tests with coverage
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

### Development Commands

#### **Monorepo Commands (from root directory):**
```bash
npm run setup              # Install all dependencies
npm run dev               # Start full development environment
npm start                 # Same as npm run dev
npm run build             # Build both for production
npm test                  # Test both backend and frontend
npm run lint              # Lint all code
npm run clean:all         # Clean everything and reinstall
```

#### **Backend Commands:**
```bash
npm run backend:dev       # Start backend development server
npm run backend:start     # Start backend production server
npm run test:backend      # Run backend tests only
npm run lint:backend      # Lint backend code only

# Or work directly in backend folder:
cd backend
npm run dev              # Development with hot reload
npm start                # Production server
npm test                 # Run tests
npm run test:watch       # Tests in watch mode
npm run test:coverage    # Tests with coverage
```

#### **Frontend Commands:**
```bash
npm run frontend:dev      # Start frontend development server
npm run frontend:start    # Same as above
npm run test:frontend     # Run frontend tests only
npm run lint:frontend     # Lint frontend code only

# Or work directly in frontend folder:
cd frontend
npm start                # Development server
npm run build:prod       # Build for production
npm test                 # Run tests
npm run test:coverage    # Tests with coverage
npm run e2e              # End-to-end tests
```

## 🏗️ Production Deployment

### Backend Deployment
1. Set production environment variables
2. Build the application: `npm run build`
3. Start with process manager: `pm2 start server/app.js`

### Frontend Deployment
1. Build for production: `cd client && npm run build`
2. Serve static files through web server (Nginx/Apache)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation in `/docs`

## 🔄 Version History

- **v1.0.0**: Initial release with core MEAN stack functionality
- Authentication and authorization system
- Tariff management with tiered pricing
- Responsive Angular frontend with Material Design
- Complete API documentation
- Testing setup for both frontend and backend

## 🔄 Monorepo Benefits

### Separation of Concerns
- **Frontend (`/frontend`)**: Pure Angular application with its own dependencies
- **Backend (`/backend`)**: Pure Node.js API with its own dependencies
- **Root**: Orchestration scripts and shared development tools

### Independent Development
- **Isolated Dependencies**: No conflicts between frontend and backend packages
- **Independent Versioning**: Each part can be versioned separately
- **Parallel Development**: Teams can work independently on frontend/backend
- **Separate Testing**: Independent test suites for each part

### Deployment Flexibility
- **Frontend**: Can be deployed to CDN, static hosting (Netlify, Vercel)
- **Backend**: Can be deployed to cloud services (AWS, Azure, Heroku)
- **Containerization**: Each part can have its own Docker container
- **Scaling**: Independent horizontal scaling for frontend and backend

### Development Workflow
```bash
# Work on backend only
cd backend && npm run dev

# Work on frontend only  
cd frontend && npm start

# Full development environment
npm run dev  # Runs both concurrently
```

---

**Built with ❤️ by the Vitraya Team using Modern MEAN Stack Architecture**
