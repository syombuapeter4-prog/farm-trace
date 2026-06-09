# Farm Trace Backend - Development Guide

## Project Overview
Farm Trace Backend is a Node.js Express application for managing farm operations and traceability. It uses SQLite for data storage and includes authentication, logging, and comprehensive error handling.

## Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite3
- **Language**: JavaScript
- **Authentication**: JWT
- **Logging**: Winston
- **Validation**: Express-validator

## Project Structure
```
farm_trace/
├── src/
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration files
│   └── app.js           # Main application file
├── .env.example         # Environment variables template
├── .gitignore           # Git ignore file
├── package.json         # Dependencies
└── README.md            # Project documentation
```

## Setup Instructions
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and configure
3. Run the development server: `npm run dev`
4. API will be available at `http://localhost:3000`

## Development Commands
- `npm run dev` - Start development server with auto-reload
- `npm start` - Start production server
- `npm test` - Run test suite (when configured)

## Key Features
- RESTful API architecture
- JWT-based authentication
- Structured logging with Winston
- Centralized error handling
- Request validation
- Environment-based configuration
