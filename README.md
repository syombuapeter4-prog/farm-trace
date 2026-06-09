# Farm Trace Backend

A comprehensive Node.js Express backend application for managing farm operations and traceability. This system enables farms to track crops, maintain traceability records, and manage user authentication.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Development](#development)

## Features

✅ **User Authentication** - JWT-based authentication with secure password hashing  
✅ **Farm Management** - Create and manage multiple farms  
✅ **Crop Tracking** - Track crops with planting and harvest dates  
✅ **Traceability** - Maintain batch records for supply chain traceability  
✅ **Error Handling** - Centralized error handling with custom error classes  
✅ **Logging** - Structured logging with Winston  
✅ **Validation** - Request validation using express-validator  
✅ **Security** - CORS, Helmet, and JWT security measures  

## Tech Stack

- **Runtime**: Node.js (v16+)
- **Framework**: Express.js 4.18+
- **Database**: SQLite3
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Logging**: Winston
- **Security**: Helmet, CORS
- **Validation**: express-validator
- **Development**: Nodemon

## Project Structure

```
farm_trace/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.js      # SQLite database setup
│   │   └── logger.js        # Winston logger configuration
│   ├── controllers/          # Route controllers (business logic)
│   ├── middleware/           # Custom middleware
│   │   ├── authentication.js # JWT verification
│   │   └── errorHandler.js  # Error handling
│   ├── models/              # Database models (future)
│   ├── routes/              # API route definitions
│   ├── utils/               # Utility functions
│   │   ├── dbUtils.js      # Database helper functions
│   │   └── passwordUtils.js # Password hashing utilities
│   ├── app.js              # Express app setup
│   └── server.js           # Server entry point
├── data/                    # SQLite database file (git ignored)
├── logs/                    # Application logs (git ignored)
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Installation

1. **Clone or extract the project**:
   ```bash
   cd farm_trace
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment configuration**:
   ```bash
   cp .env.example .env
   ```

4. **Update `.env` file** with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   JWT_SECRET=your_secure_secret_key_here
   DB_PATH=./data/farm_trace.db
   LOG_LEVEL=debug
   ```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | development |
| `PORT` | Server port | 3000 |
| `HOST` | Server host | localhost |
| `JWT_SECRET` | JWT signing secret | your_secret_key_here |
| `JWT_EXPIRE` | Token expiration time | 7d |
| `DB_PATH` | SQLite database path | ./data/farm_trace.db |
| `LOG_LEVEL` | Log level (debug, info, warn, error) | debug |
| `LOG_DIR` | Log directory path | ./logs |

## Running the Application

### Development Mode
```bash
npm run dev
```
Starts the server with auto-reload using Nodemon.

### Production Mode
```bash
npm start
```
Starts the server normally.

### Test Mode
```bash
npm test
```
(Test suite configuration pending)

## API Endpoints

### Health Check
- `GET /health` - Check if server is running

### Authentication Routes
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Farm Routes
- `GET /api/farms` - Get all farms
- `POST /api/farms` - Create new farm
- `GET /api/farms/:id` - Get farm details, including crops
- `PUT /api/farms/:id` - Update farm
- `DELETE /api/farms/:id` - Delete farm

### Crop Routes
- `GET /api/crops` - Get all crops
- `GET /api/crops?farmId=:farmId` - Filter crops by farm
- `POST /api/crops` - Create new crop
- `GET /api/crops/:id` - Get crop details
- `PUT /api/crops/:id` - Update crop
- `DELETE /api/crops/:id` - Delete crop

### Traceability Routes
- `GET /api/traceability` - Get all traceability records
- `GET /api/traceability?cropId=:cropId` - Filter by crop
- `GET /api/traceability/batch/:batchNumber` - Find record by batch number
- `POST /api/traceability` - Create new record
- `GET /api/traceability/:id` - Get record details
- `PUT /api/traceability/:id` - Update record
- `DELETE /api/traceability/:id` - Delete record

## Development

### Adding New Routes

1. Create a controller in `src/controllers/` (e.g., `userController.js`)
2. Create a route file in `src/routes/` (e.g., `userRoutes.js`)
3. Import and use the route in `src/app.js`:
   ```javascript
   import userRoutes from './routes/userRoutes.js';
   app.use('/api/users', userRoutes);
   ```

### Adding Database Models

Database tables are automatically created on first run. Modify `src/config/database.js` to add new tables.

### Error Handling

Use custom error classes from `middleware/errorHandler.js`:
```javascript
import { ApiError, ValidationError, AuthenticationError } from '../middleware/errorHandler.js';

// Throw errors in your code
throw new ValidationError('Invalid input');
throw new AuthenticationError('Unauthorized');
throw new ApiError('Custom error message', 500);
```

### Logging

Use the logger from `config/logger.js`:
```javascript
import logger from '../config/logger.js';

logger.info('Information message');
logger.error('Error message', error);
logger.warn('Warning message');
logger.debug('Debug message');
```

## Database

### SQLite Schema

The application automatically creates the following tables on startup:

- **users** - User accounts
- **farms** - Farm records
- **crops** - Crop information
- **traceability_records** - Supply chain traceability data

### Database Location
Default: `./data/farm_trace.db`

## Logs

Application logs are stored in `./logs/`:
- `error.log` - Error level logs
- `combined.log` - All logs
- Console output - Real-time logs in development

## Security Considerations

✅ Passwords are hashed with bcrypt (10 salt rounds)  
✅ JWT tokens for stateless authentication  
✅ Helmet.js for security headers  
✅ CORS enabled for cross-origin requests  
✅ Centralized error handling (no stack traces in production)  
✅ Environment-based configuration  

## License

MIT

## Support

For issues and feature requests, please create an issue in the project repository.
