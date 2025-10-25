# Database Manager Frontend

A modern React application for managing multiple database connections and generating public APIs.

## Features

- **User Authentication**: Register, login, and secure session management
- **Project Management**: Create and manage database projects
- **Multi-Database Support**: PostgreSQL, Neon DB, MongoDB, Supabase, Firebase
- **Database Interface**: View, create, edit, and delete database records
- **Public API Generation**: Create API keys for external access
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Glass-morphism design with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend server running on port 5000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## User Flow

### 1. Authentication
- **Register**: Create a new account with email, password, and name
- **Login**: Sign in with your credentials
- **Auto-redirect**: Authenticated users are redirected to dashboard

### 2. Project Management
- **Create Project**: 
  - Enter project name
  - Select database type (PostgreSQL, Neon DB, MongoDB, Supabase, Firebase)
  - Provide connection credentials
  - System automatically tests connection
- **View Projects**: See all your projects with status indicators
- **Edit Project**: Update project settings or fix connection issues
- **Delete Project**: Remove projects you no longer need

### 3. Database Operations
- **View Tables**: Browse all tables/collections in your database
- **Table Data**: View, create, edit, and delete records
- **Schema Discovery**: Automatically detect table structure
- **Real-time Updates**: Changes are reflected immediately

### 4. Public API Generation
- **Generate API Key**: Create secure API keys for external access
- **Set Permissions**: Control which operations are allowed (GET, POST, PUT, DELETE)
- **Table Access**: Specify which tables can be accessed
- **Copy URLs**: Easy copying of API endpoints

## Database Configuration

### PostgreSQL/Neon DB
```json
{
  "connectionString": "postgresql://user:password@host:port/database",
  "schema": "public"
}
```

### MongoDB
```json
{
  "connectionString": "mongodb://localhost:27017",
  "dbName": "mydatabase"
}
```

### Supabase
```json
{
  "url": "https://your-project.supabase.co",
  "anonKey": "your-anon-key"
}
```

### Firebase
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

## API Integration

The frontend communicates with the backend through these endpoints:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Projects
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Database Operations
- `GET /api/projects/:id/tables` - List tables
- `GET /api/projects/:id/tables/:table` - Get table data
- `POST /api/projects/:id/tables/:table` - Create record
- `PUT /api/projects/:id/tables/:table/:id` - Update record
- `DELETE /api/projects/:id/tables/:table/:id` - Delete record

### Public API
- `POST /api/public/generate/:projectId` - Generate API key
- `GET /api/public/:apiKey/:table` - Public data access

## Components Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── ProtectedRoute.jsx
│   ├── dashboard/
│   │   └── Dashboard.jsx
│   ├── database/
│   │   └── DatabaseInterface.jsx
│   ├── layout/
│   │   └── Layout.jsx
│   └── projects/
│       ├── ProjectList.jsx
│       └── ProjectForm.jsx
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── api.js
└── App.jsx
```

## State Management

The application uses React Context for global state management:

- **AuthContext**: Manages user authentication state, login/logout functions
- **Local State**: Component-level state for forms, loading states, and UI interactions

## Styling

- **Tailwind CSS**: Utility-first CSS framework
- **Custom Components**: Reusable button and card components
- **Glass-morphism**: Modern glass-like design elements
- **Responsive**: Mobile-first responsive design

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Protected Routes**: Automatic redirection for unauthenticated users
- **Input Validation**: Client-side form validation
- **Error Handling**: Comprehensive error handling and user feedback

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Deployment

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service

3. Update the API base URL in your environment variables

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.