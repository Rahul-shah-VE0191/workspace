# V-Billing

A modern, scalable billing management system built with React, TypeScript, and best practices.

## 🚀 Features

- **Dashboard** - Overview of billing statistics and recent activities
- **Invoice Management** - Create, edit, view, and delete invoices
- **Customer Management** - Manage customer information and billing details
- **Payment Processing** - Track payments and payment history
- **Reports & Analytics** - Generate billing reports and analytics
- **User Authentication** - Secure login and role-based access control

## 📁 Project Architecture

```
v-billing/
├── public/                     # Static files
│   ├── index.html
│   └── assets/
├── src/
│   ├── api/                    # API layer - Axios instances and API calls
│   │   ├── axios.ts            # Axios configuration
│   │   ├── endpoints.ts        # API endpoints constants
│   │   └── services/           # API service modules
│   │       ├── auth.api.ts
│   │       ├── invoice.api.ts
│   │       ├── customer.api.ts
│   │       └── payment.api.ts
│   │
│   ├── assets/                 # Static assets (images, fonts, etc.)
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   │
│   ├── components/             # Reusable UI components
│   │   ├── common/             # Generic components
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Modal/
│   │   │   ├── Table/
│   │   │   ├── Card/
│   │   │   └── Loader/
│   │   ├── forms/              # Form components
│   │   │   ├── InvoiceForm/
│   │   │   ├── CustomerForm/
│   │   │   └── PaymentForm/
│   │   └── layout/             # Layout components
│   │       ├── Header/
│   │       ├── Sidebar/
│   │       ├── Footer/
│   │       └── MainLayout/
│   │
│   ├── config/                 # Configuration files
│   │   ├── app.config.ts       # App configuration
│   │   ├── routes.config.ts    # Route configuration
│   │   └── constants.ts        # App constants
│   │
│   ├── contexts/               # React Context providers
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   └── AppContext.tsx
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useFetch.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── useToast.ts
│   │
│   ├── pages/                  # Page components (routes)
│   │   ├── Dashboard/
│   │   ├── Invoices/
│   │   ├── Customers/
│   │   ├── Payments/
│   │   ├── Reports/
│   │   ├── Settings/
│   │   ├── Auth/
│   │   │   ├── Login/
│   │   │   ├── Register/
│   │   │   └── ForgotPassword/
│   │   └── NotFound/
│   │
│   ├── routes/                 # Routing configuration
│   │   ├── AppRoutes.tsx       # Main routes component
│   │   ├── PrivateRoute.tsx    # Protected route wrapper
│   │   └── PublicRoute.tsx     # Public route wrapper
│   │
│   ├── services/               # Business logic services
│   │   ├── auth.service.ts
│   │   ├── invoice.service.ts
│   │   ├── customer.service.ts
│   │   ├── payment.service.ts
│   │   └── storage.service.ts
│   │
│   ├── store/                  # State management (Redux/Zustand)
│   │   ├── index.ts
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── invoiceSlice.ts
│   │   │   ├── customerSlice.ts
│   │   │   └── uiSlice.ts
│   │   └── hooks.ts            # Typed hooks for store
│   │
│   ├── styles/                 # Global styles
│   │   ├── global.css
│   │   ├── variables.css
│   │   └── mixins.css
│   │
│   ├── types/                  # TypeScript type definitions
│   │   ├── index.ts
│   │   ├── auth.types.ts
│   │   ├── invoice.types.ts
│   │   ├── customer.types.ts
│   │   ├── payment.types.ts
│   │   └── api.types.ts
│   │
│   ├── utils/                  # Utility functions
│   │   ├── formatters.ts       # Date, currency formatters
│   │   ├── validators.ts       # Form validation helpers
│   │   ├── helpers.ts          # General helpers
│   │   └── constants.ts        # Utility constants
│   │
│   ├── App.tsx                 # Main App component
│   ├── index.tsx               # Entry point
│   └── vite-env.d.ts           # Vite type declarations
│
├── .env                        # Environment variables
├── .env.example                # Environment variables example
├── .eslintrc.cjs               # ESLint configuration
├── .prettierrc                 # Prettier configuration
├── .gitignore                  # Git ignore rules
├── index.html                  # HTML template
├── package.json                # Project dependencies
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # TypeScript config for Node
├── vite.config.ts              # Vite configuration
└── README.md                   # Project documentation
```

## 🛠️ Tech Stack

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **React Router v6** - Routing
- **Redux Toolkit** - State Management
- **Axios** - HTTP Client
- **Tailwind CSS** - Styling
- **React Hook Form** - Form Handling
- **Zod** - Schema Validation
- **React Query** - Server State Management
- **ESLint & Prettier** - Code Quality

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/v-billing.git
   cd v-billing
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your configuration.

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run tests |
| `npm run test:coverage` | Run tests with coverage |

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3000/api` |
| `VITE_APP_NAME` | Application name | `V-Billing` |
| `VITE_APP_VERSION` | Application version | `1.0.0` |

## 📚 Code Conventions

### File Naming
- **Components**: PascalCase (`Button.tsx`, `InvoiceForm.tsx`)
- **Hooks**: camelCase with `use` prefix (`useAuth.ts`, `useFetch.ts`)
- **Utils**: camelCase (`formatters.ts`, `validators.ts`)
- **Types**: PascalCase with `.types.ts` suffix (`invoice.types.ts`)

### Component Structure
```tsx
// Component.tsx
import React from 'react';
import styles from './Component.module.css';
import { ComponentProps } from './Component.types';

export const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Hooks
  // State
  // Effects
  // Handlers
  // Render
  return <div className={styles.container}>...</div>;
};
```

### Folder Structure for Components
```
ComponentName/
├── index.ts              # Export file
├── ComponentName.tsx     # Main component
├── ComponentName.test.tsx # Tests
├── ComponentName.types.ts # Types
└── ComponentName.module.css # Styles
```

## 🔐 Authentication Flow

1. User submits login credentials
2. API validates and returns JWT tokens
3. Tokens stored in localStorage/httpOnly cookies
4. Auth context manages authentication state
5. Protected routes check auth status
6. Token refresh handled automatically

## 📊 State Management

We use **Redux Toolkit** for global state management:

- **Auth Slice**: User authentication state
- **Invoice Slice**: Invoice data and operations
- **Customer Slice**: Customer data management
- **UI Slice**: UI state (modals, notifications, theme)

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 📝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Your Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- React Team for the amazing library
- All contributors who helped build this project
