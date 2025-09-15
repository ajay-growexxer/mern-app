# MERN Feed Management System

A full-stack web application built with MongoDB, Express.js, React.js, and Node.js for managing and sharing feeds with authentication, like/comment functionality, and real-time updates.

## 🚀 Features

- **User Authentication** - Login, Register, and Profile Management
- **Feed Management** - Create, Read, Update, Delete feeds
- **Social Features** - Like and Comment on feeds
- **Search & Filter** - Search feeds by content and filter by categories
- **Responsive Design** - Mobile-friendly UI with Tailwind CSS
- **Real-time Updates** - Live engagement metrics
- **Redis Caching** - Fast data retrieval with Redis
- **JWT Authentication** - Secure token-based authentication

## 📋 Prerequisites

- **Node.js** - Version 23.9 (Required)
- **MongoDB** - Version 4.2 or higher
- **Redis** - Version 6.0 or higher
- **npm** - Version 9.0 or higher

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd mern-app
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

```

**Backend Environment Variables (.env):**

```env
# Server Configuration
NODE_ENV=development
PORT=3001

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/mern-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# Redis Configuration
REDIS_URL=redis://localhost:6379

```

**Start Backend Server:**

```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 3. Frontend Setup

````bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Create environment file
**Frontend Environment Variables (.env):**

```env
# React App Configuration
REACT_APP_API_URL=http://localhost:3001/api

````

**Start Frontend Development Server:**

````bash
# Development mode
npm start


**Run Database Migration:**

```bash
# Navigate to backend directory
cd backend

# Run migration to create dummy data
npm run migrate
````

## 🚀 Running the Application

### Development Mode

1. **Start Backend Server:**

   ```bash
   cd backend
   npm run dev
   ```

   Backend will run on: `http://localhost:3001`

2. **Start Frontend Server:**

   ```bash
   cd frontend
   npm start
   ```

   Frontend will run on: `http://localhost:3000`

3. **Access the Application:**
   - Open your browser and go to `http://localhost:3000`
   - API Documentation available at `http://localhost:3001/api-docs`

## 📁 Project Structure

```
mern-app/
├── backend/
│   ├── auth/                 # Authentication routes & controllers
│   ├── user/                 # User management routes & controllers
│   ├── feed/                 # Feed management routes & controllers
│   ├── model/                # MongoDB models
│   ├── middleware/           # Custom middleware
│   ├── util/                 # Utility functions
│   ├── migrations/           # Database migrations
│   ├── app.js               # Express app configuration
│   └── server.js            # Server entry point
├── frontend/
│   ├── public/              # Static files
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API services
│   │   └── App.js           # Main App component
│   └── package.json
├── .gitignore
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Node.js Version Mismatch**

   - Ensure you're using Node.js version 23.9
   - Use `node --version` to check

2. **MongoDB Connection Issues**

   - Ensure MongoDB is running
   - Check connection string in .env file

3. **Redis Connection Issues**

   - Ensure Redis is running
   - Check Redis URL in .env file

4. **Port Already in Use**
   - Change PORT in .env file
   - Kill existing processes using the port

---
