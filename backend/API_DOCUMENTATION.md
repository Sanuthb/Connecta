# Database-as-a-Service API Documentation

## Overview
This API provides a complete database management platform where users can:
1. **Register/Login** to create accounts
2. **Create Projects** with database connections
3. **Manage Database Operations** through a unified interface
4. **Generate Public APIs** for external access

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### 1. Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### 2. Project Management

#### Create Project
```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My E-commerce Project",
  "dbType": "mongodb",
  "config": {
    "connectionString": "mongodb://localhost:27017",
    "dbName": "ecommerce"
  }
}
```

**Supported Database Types:**
- `postgres` - PostgreSQL
- `neondb` - Neon Database (PostgreSQL)
- `mongodb` - MongoDB
- `supabase` - Supabase
- `firebase` - Firebase Firestore

**Configuration Examples:**

**PostgreSQL/Neon:**
```json
{
  "connectionString": "postgresql://user:password@host:port/database",
  "schema": "public"
}
```

**MongoDB:**
```json
{
  "connectionString": "mongodb://localhost:27017",
  "dbName": "mydatabase"
}
```

**Supabase:**
```json
{
  "url": "https://your-project.supabase.co",
  "anonKey": "your-anon-key"
}
```

**Firebase:**
```json
{
  "serviceAccount": {
    "type": "service_account",
    "project_id": "your-project",
    "private_key_id": "...",
    "private_key": "...",
    "client_email": "...",
    "client_id": "...",
    "auth_uri": "...",
    "token_uri": "..."
  }
}
```

#### Get All Projects
```http
GET /api/projects
Authorization: Bearer <token>
```

#### Get Single Project
```http
GET /api/projects/{projectId}
Authorization: Bearer <token>
```

#### Update Project
```http
PUT /api/projects/{projectId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Project Name",
  "config": {
    // Updated configuration
  }
}
```

#### Delete Project
```http
DELETE /api/projects/{projectId}
Authorization: Bearer <token>
```

### 3. Database Operations

#### Get Tables/Collections
```http
GET /api/projects/{projectId}/tables
Authorization: Bearer <token>
```

#### Get Table Schema
```http
GET /api/projects/{projectId}/tables/{tableName}/schema
Authorization: Bearer <token>
```

#### Get Table Data
```http
GET /api/projects/{projectId}/tables/{tableName}
Authorization: Bearer <token>
```

#### Get Single Record
```http
GET /api/projects/{projectId}/tables/{tableName}/{id}
Authorization: Bearer <token>
```

#### Create Record
```http
POST /api/projects/{projectId}/tables/{tableName}
Authorization: Bearer <token>
Content-Type: application/json

{
  "field1": "value1",
  "field2": "value2"
}
```

#### Update Record
```http
PUT /api/projects/{projectId}/tables/{tableName}/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "field1": "updated_value1"
}
```

#### Delete Record
```http
DELETE /api/projects/{projectId}/tables/{tableName}/{id}
Authorization: Bearer <token>
```

#### Get Table Statistics
```http
GET /api/projects/{projectId}/tables/{tableName}/stats
Authorization: Bearer <token>
```

### 4. Public API Generation

#### Generate Public API Key
```http
POST /api/public/generate/{projectId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "tables": ["users", "products"], // or "*" for all tables
  "permissions": ["GET", "POST", "PUT", "DELETE"]
}
```

#### Use Public API
```http
GET /api/public/{apiKey}/{tableName}
POST /api/public/{apiKey}/{tableName}
PUT /api/public/{apiKey}/{tableName}/{id}
DELETE /api/public/{apiKey}/{tableName}/{id}
```

## User Flow Example

### 1. Register and Login
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

### 2. Create Project
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My MongoDB Project",
    "dbType": "mongodb",
    "config": {
      "connectionString": "mongodb://localhost:27017",
      "dbName": "mydb"
    }
  }'
```

### 3. Get Tables
```bash
curl -X GET http://localhost:5000/api/projects/{projectId}/tables \
  -H "Authorization: Bearer <token>"
```

### 4. Create Record
```bash
curl -X POST http://localhost:5000/api/projects/{projectId}/tables/users \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

### 5. Generate Public API
```bash
curl -X POST http://localhost:5000/api/public/generate/{projectId} \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"tables":["users"],"permissions":["GET","POST"]}'
```

### 6. Use Public API
```bash
curl -X GET http://localhost:5000/api/public/{apiKey}/users
```

## Response Formats

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

### Project Response
```json
{
  "project": {
    "id": "project-uuid",
    "name": "Project Name",
    "dbType": "mongodb",
    "status": "connected",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "connectionId": "connection-uuid",
    "publicAPIs": 2
  }
}
```

## Database Support

### PostgreSQL/Neon
- Full SQL support
- Schema management
- Table relationships
- Stored procedures

### MongoDB
- Document-based operations
- Collection management
- Flexible schema
- Aggregation pipelines

### Supabase
- Real-time subscriptions
- Row Level Security (RLS)
- PostgreSQL compatibility
- Built-in authentication

### Firebase
- Firestore collections
- Real-time updates
- Offline support
- Scalable NoSQL

## Security Features

- JWT-based authentication
- Project-based access control
- API key permissions
- Connection encryption
- User isolation

## Rate Limiting
- Public APIs: 1000 requests/hour per API key
- Authenticated endpoints: 10000 requests/hour per user
- Connection limits: 10 concurrent connections per user

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Environment Variables

```env
PORT=5000
JWT_SECRET=your-secret-key
NODE_ENV=development
```

## Getting Started

1. Install dependencies: `npm install`
2. Set environment variables
3. Start server: `npm run dev`
4. Register a user account
5. Create your first project
6. Start managing your database!
