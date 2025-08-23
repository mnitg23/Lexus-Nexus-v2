# Mobile App Monorepo

A full-stack mobile application built with React Native (Expo) and Node.js (Express) in a monorepo setup.

## 🏗️ Project Structure

```
mobile-app-monorepo/
├── apps/
│   ├── mobile/          # React Native Expo app
│   └── api/             # Node.js Express API server
├── packages/
│   └── types/           # Shared TypeScript types and validation schemas
├── package.json         # Root workspace configuration
├── postman_collection.json
└── README.md
```

## 🛠️ Tech Stack

### Backend (API)
- **Framework**: Node.js + Express + TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh tokens
- **Validation**: Zod schemas
- **Testing**: Vitest + Supertest
- **Security**: Helmet, CORS, Rate Limiting

### Frontend (Mobile)
- **Framework**: React Native with Expo
- **State Management**: Zustand (client state) + React Query (server cache)
- **Styling**: TailwindCSS (NativeWind)
- **Navigation**: React Navigation v6
- **Forms**: React Hook Form
- **Testing**: Vitest + Testing Library

### Shared
- **Types**: Shared TypeScript types with Zod validation
- **Monorepo**: npm workspaces
- **Version Control**: Git

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL database
- Expo CLI (for mobile development)
- Git

### 1. Clone and Install

```bash
git clone <repository-url>
cd mobile-app-monorepo
npm install
```

### 2. Environment Setup

#### API Environment (.env)
```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/mobile_app_db?schema=public"
JWT_ACCESS_SECRET="your-super-secret-access-key-minimum-32-characters"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-minimum-32-characters"
PORT=3001
NODE_ENV="development"
API_URL="http://localhost:3001"
CORS_ORIGINS="http://localhost:3000,exp://192.168.1.100:8081"
```

#### Mobile Environment (.env)
```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Edit `apps/mobile/.env` (replace with your local IP):
```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:3001/api
EXPO_PUBLIC_API_TIMEOUT=10000
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_DEBUG=true
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed with demo data
npm run db:seed
```

### 4. Start Development

```bash
# Start both API and Mobile concurrently
npm run dev

# Or start individually:
npm run dev:api     # API server on http://localhost:3001
npm run dev:mobile  # Expo dev server (scan QR with Expo Go app)
```

## 📱 Demo Accounts

After seeding the database, you can use these demo accounts:

```
Email: demo@example.com
Password: Password123

Email: jane@example.com  
Password: Password456
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests for specific workspace
npm run test:api
npm run test:mobile

# Run tests with coverage
npm run test:api -- --coverage
```

## 📖 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (invalidate refresh token) |
| POST | `/api/auth/logout-all` | Logout from all devices |
| GET | `/api/auth/profile` | Get user profile |

### Task Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get user tasks (paginated) |
| POST | `/api/tasks` | Create new task |
| GET | `/api/tasks/:id` | Get task by ID |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Get task statistics |

### Query Parameters

#### GET /api/tasks
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `status` (string): Filter by status (pending, in_progress, completed)

### Health Check

- GET `/api/health` - API health status
- GET `/health` - Simple server status

## 📄 Request/Response Examples

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com", 
  "password": "Password123"
}
```

### Create Task
```bash
POST /api/tasks
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive docs",
  "status": "pending"
}
```

## 🔧 Development Scripts

### Root Level
```bash
npm run dev          # Start both API and mobile
npm run build        # Build all workspaces
npm test             # Run all tests
npm run clean        # Clean all node_modules
```

### API Specific
```bash
npm run dev:api      # Start API server
npm run build:api    # Build API
npm run test:api     # Run API tests
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

### Mobile Specific
```bash
npm run dev:mobile   # Start Expo dev server
npm run android      # Run on Android
npm run ios          # Run on iOS
npm run web          # Run on web
npm run test:mobile  # Run mobile tests
```

## 🏗️ Architecture

### Database Schema

#### Users Table
```sql
- id (String, Primary Key, CUID)
- email (String, Unique)
- password (String, Hashed)
- name (String)
- createdAt (DateTime)
- updatedAt (DateTime)
```

#### Tasks Table  
```sql
- id (String, Primary Key, CUID)
- title (String)
- description (String, Nullable)
- status (Enum: PENDING, IN_PROGRESS, COMPLETED)
- userId (String, Foreign Key)
- createdAt (DateTime)
- updatedAt (DateTime)
```

#### RefreshTokens Table
```sql
- id (String, Primary Key, CUID)
- token (String, Unique)
- userId (String, Foreign Key)
- expiresAt (DateTime)
- createdAt (DateTime)
```

### Authentication Flow

1. **Registration/Login**: Returns access token (15min) + refresh token (7 days)
2. **API Requests**: Include `Authorization: Bearer <access_token>` header
3. **Token Refresh**: When access token expires, use refresh token to get new tokens
4. **Logout**: Invalidates refresh token(s)

### State Management

#### Client State (Zustand)
- Authentication state (user, tokens)
- Task state with optimistic updates
- UI state and preferences

#### Server State (React Query)
- API data fetching and caching
- Background sync and refetch
- Optimistic updates with rollback

## 📦 Key Dependencies

### Backend
- `express` - Web framework
- `@prisma/client` - Database ORM
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `zod` - Schema validation
- `helmet` - Security middleware
- `cors` - CORS handling

### Frontend  
- `expo` - React Native framework
- `@tanstack/react-query` - Server state management
- `zustand` - Client state management
- `react-hook-form` - Form handling
- `@react-navigation/native` - Navigation
- `nativewind` - TailwindCSS for React Native

## 🔍 Testing Strategy

### API Tests
- Unit tests for services and utilities
- Integration tests for API endpoints
- Authentication flow testing
- Database operations testing

### Mobile Tests
- Component unit tests
- Hook testing with React Query
- Navigation testing
- State management testing

### E2E Tests (Minimal)
- Happy path user authentication
- Task CRUD operations
- Critical user flows

## 🚀 Deployment

### API Deployment
1. Build the application: `npm run build:api`
2. Set production environment variables
3. Run database migrations: `npm run db:migrate:deploy`
4. Start server: `npm run start:api`

### Mobile Deployment
1. Build for production: `expo build`
2. Deploy to app stores using EAS Build
3. Update API URL in production environment

## 🔒 Security Features

- JWT access tokens (short-lived) + refresh tokens
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100 requests per 15 minutes)
- CORS configuration
- Helmet security headers
- Input validation with Zod schemas
- SQL injection protection (Prisma)

## 📋 Environment Variables

### Required API Variables
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_ACCESS_SECRET` - JWT signing secret (32+ chars)
- `JWT_REFRESH_SECRET` - Refresh token secret (32+ chars)

### Optional API Variables
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `CORS_ORIGINS` - Allowed origins (comma-separated)
- `JWT_ACCESS_EXPIRES_IN` - Access token expiry (default: 15m)
- `JWT_REFRESH_EXPIRES_IN` - Refresh token expiry (default: 7d)

### Required Mobile Variables
- `EXPO_PUBLIC_API_URL` - API base URL

## 🛠️ Troubleshooting

### Common Issues

1. **Database connection issues**
   - Check PostgreSQL is running
   - Verify DATABASE_URL format
   - Ensure database exists

2. **Mobile can't connect to API**
   - Check API server is running on correct port
   - Use your local IP address in EXPO_PUBLIC_API_URL
   - Ensure devices are on same network

3. **JWT token issues**
   - Verify JWT secrets are at least 32 characters
   - Check token expiry times
   - Clear AsyncStorage on mobile app

4. **Build issues**
   - Clear node_modules: `npm run clean && npm install`
   - Regenerate Prisma client: `npm run db:generate`
   - Check TypeScript errors: `npx tsc --noEmit`

### Development Tips

- Use Prisma Studio for database inspection: `npm run db:studio`
- Import Postman collection for API testing
- Use React DevTools for debugging
- Enable Flipper for React Native debugging
- Check Expo logs for mobile issues

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit changes: `git commit -am 'Add new feature'`
6. Push to branch: `git push origin feature/new-feature`
7. Submit a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, please open an issue in the GitHub repository or contact the development team.