# MongoDB Setup with Mongoose

This project now uses MongoDB with Mongoose for user authentication and data storage.

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/connecta_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Server Configuration
PORT=9000
```

## Installation

1. Install the new dependencies:
```bash
cd backend
npm install
```

2. Make sure MongoDB is running on your system:
   - For local development: `mongod`
   - For MongoDB Atlas: Use your connection string in MONGODB_URI

## Features

### User Model
- **Name**: Required, max 50 characters
- **Email**: Required, unique, validated format
- **Password**: Required, min 6 characters, automatically hashed
- **Projects**: Array of project references
- **isActive**: Boolean flag for user status
- **lastLogin**: Tracks last login time
- **Timestamps**: Automatic createdAt and updatedAt

### Authentication
- **Registration**: Creates new users with hashed passwords
- **Login**: Validates credentials and updates lastLogin
- **Profile**: Retrieves user information with populated projects
- **JWT Tokens**: 7-day expiration for secure authentication

### Database Features
- **Automatic Password Hashing**: Using bcrypt with salt rounds
- **Email Validation**: Regex pattern validation
- **Unique Constraints**: Prevents duplicate emails
- **Indexes**: Optimized queries on email and createdAt
- **JSON Sanitization**: Passwords removed from API responses

## Usage

The authentication endpoints remain the same:
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth)

All user data is now persisted in MongoDB instead of in-memory storage.
