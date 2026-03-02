# Frontend Documentation

## Overview
The frontend is built with Angular 17, providing a modern, responsive user interface for the tariff management system.

## Architecture
- **Standalone Components**: Modern Angular architecture
- **Feature Modules**: Organized by domain (auth, tariffs, users)
- **Shared Components**: Reusable UI components
- **Material Design**: Angular Material for consistent UI
- **Reactive Programming**: RxJS for state management

## Project Structure
```
src/
├── app/
│   ├── core/                # Singleton services, guards
│   ├── shared/              # Shared components, pipes, directives
│   ├── features/            # Feature modules
│   │   ├── auth/           # Authentication feature
│   │   ├── tariffs/        # Tariff management
│   │   └── dashboard/      # Dashboard feature
│   └── app.component.ts     # Root component
├── environments/            # Environment configurations
└── assets/                  # Static assets
```

## Features
- **Responsive Design**: Mobile-first approach
- **Authentication**: JWT token management
- **Role-based Access**: Different views for different roles
- **Form Validation**: Reactive forms with validation
- **Error Handling**: Global error handling
- **Loading States**: User feedback for async operations

## Development

### Setup
```bash
cd frontend
npm install
npm start
```

### Building
```bash
npm run build:prod    # Production build
npm run build         # Development build
```

### Testing
```bash
npm test              # Unit tests
npm run test:coverage # With coverage
npm run e2e           # End-to-end tests
```

## Styling
- **Angular Material**: Primary UI framework
- **SCSS**: Styling preprocessor
- **Responsive**: Mobile-first design
- **Theming**: Customizable Material theme
