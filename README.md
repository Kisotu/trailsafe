<p align="center">
  <img src="https://raw.githubusercontent.com/PKief/vscode-material-icon-theme/ec559a9f6bfd399b82bb44393651661b08aaf7ba/icons/folder-markdown-open.svg" align="center" width="30%">
</p>
<p align="center"><h1 align="center">TRAILSAFE</h1></p>
<p align="center">
  <em>A hiker's safety companion app for sharing trail conditions and safety updates</em>
</p>
<p align="center">
  <img src="https://img.shields.io/github/license/kisotu/trailsafe?style=default&logo=opensourceinitiative&logoColor=white&color=0080ff" alt="license">
  <img src="https://img.shields.io/github/last-commit/kisotu/trailsafe?style=default&logo=git&logoColor=white&color=0080ff" alt="last-commit">
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="mysql">
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="express">
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="react">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="nodejs">
</p>
<br>

## 🔗 Table of Contents
- [📍 Overview](#-overview)
- [🚀 Tech Stack](#-tech-stack)
- [☑️ Prerequisites](#-prerequisites)
- [⚙️ Installation](#-installation)
- [🗄️ Database Setup](#-database-setup)
- [🔐 Environment Variables](#-environment-variables)
- [🤖 Running the Application](#-running-the-application)
- [📁 Project Structure](#-project-structure)
- [🔰 Contributing](#-contributing)

---

## 📍 Overview

**TrailSafe** is a hiker's safety companion app that allows users to interact with geospatial data on an interactive map. Users can:

- Register and login with JWT-based authentication
- View pins on maps showing trail conditions and safety updates
- Add pins to maps with details about hazards, water sources, and trail difficulty
- Edit and delete their own pins
- Filter pins by difficulty level
- Explore trails with detailed information (length, time, difficulty)

---

## 🚀 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL** - Relational database (using `mysql2`)
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Mapbox GL** - Interactive maps
- **React Router** - Client-side routing

---

## ☑️ Prerequisites

Before getting started, ensure you have the following installed:

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **npm** v9 or higher (comes with Node.js)
- **MySQL** v8.0 or higher ([Download](https://dev.mysql.com/downloads/))
- **Git** ([Download](https://git-scm.com/))

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/kisotu/trailsafe.git
cd trailsafe
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

---

## 🗄️ Database Setup

### 1. Start MySQL Server

Make sure your MySQL server is running. You can start it using:

**macOS (with Homebrew):**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

**Windows:**
Open Services app → Find MySQL → Start

### 2. Create the Database

Log in to MySQL as root and create the database:

```bash
mysql -u root -p
```

Enter your password when prompted, then run:

```sql
CREATE DATABASE IF NOT EXISTS trail_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 3. Run the Database Schema

Navigate to the `server` directory and run the schema file:

```bash
cd server
mysql -u root -p trail_db < database/schema.sql
```

This will create the `users` and `pins` tables with the proper structure and indexes.

---

## 🔐 Environment Variables

### Backend (server/.env)

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your credentials:

```env
# Server Configuration
PORT=5000
CLIENT_URL=http://localhost:5173

# Database Configuration (MySQL)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=trail_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
```

**Important:** Replace `your_mysql_password` with your actual MySQL root password, and set a strong random string for `JWT_SECRET`.

### Frontend (client/.env)

Create a `.env` file in the `client` directory:

```bash
cd client
cp .env.example .env
```

Edit the `.env` file:

```env
# API URL
VITE_API_URL=http://localhost:5000

# Mapbox Access Token (Required for maps)
# Get your free token at: https://account.mapbox.com/access-tokens/
VITE_MAPBOX_TOKEN=your_mapbox_access_token_here
```

**Note:** You'll need to create a free Mapbox account and generate an access token for the map functionality to work.

---

## 🤖 Running the Application

You'll need to run both the backend server and the frontend client simultaneously.

### Terminal 1: Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`.

### Terminal 2: Start the Frontend Client

```bash
cd client
npm run dev
```

The client will start on `http://localhost:5173`.

### 3. Open in Browser

Navigate to `http://localhost:5173` in your browser.

### Default Test Credentials

After setting up the database, you can register a new account or use these steps to create a test user:

1. Click "Get Started" on the homepage
2. Fill in the registration form:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
3. Click "Create Account"
4. Log in with your credentials

---

## 📁 Project Structure

```
trailsafe/
├── README.md
├── client/                    # React Frontend
│   ├── src/
│   │   ├── api.js           # API client with auth headers
│   │   ├── App.jsx          # Main app component with routes
│   │   ├── main.jsx         # Entry point with AuthProvider
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # JWT auth context
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Navigation with auth state
│   │   │   ├── Home.jsx           # Landing page
│   │   │   ├── Dashboard.jsx      # Dashboard with map
│   │   │   ├── Pins.jsx           # Pins directory
│   │   │   ├── Map.jsx            # Interactive map
│   │   │   └── ProtectedRoute.jsx # Auth guard
│   │   ├── pages/
│   │   │   ├── Login.jsx          # Login page
│   │   │   └── Register.jsx       # Register page
│   │   └── components/ui/         # shadcn/ui components
│   ├── .env                 # Frontend environment variables
│   └── package.json
│
└── server/                  # Express Backend
    ├── server.js            # Server entry point
    ├── app.js               # Express app configuration
    ├── db.js                # MySQL connection pool
    ├── .env                 # Backend environment variables
    ├── database/
    │   └── schema.sql       # Database schema
    ├── middleware/
    │   └── auth.js          # JWT authentication middleware
    ├── models/
    │   ├── User.js          # User model (MySQL queries)
    │   └── Pin.js           # Pin model (MySQL queries)
    ├── controllers/
    │   ├── AuthController.js       # Login/register endpoints
    │   ├── PinController.js        # Pin CRUD operations
    │   └── UserController.js       # User endpoints
    ├── routes/
    │   ├── Auth.js          # Auth routes (/auth/signup, /auth/signin)
    │   ├── Pins.js          # Pin routes (/pins)
    │   └── Users.js         # User routes (/users)
    └── package.json
```

---

## 🔑 Authentication Flow

1. **Register** (`POST /auth/signup`): Creates a new user with hashed password in MySQL
2. **Login** (`POST /auth/signin`): Verifies credentials and returns JWT token
3. **Token Storage**: JWT token is stored in `localStorage` on the client
4. **Protected Routes**: Routes wrapped in `ProtectedRoute` check for valid token
5. **API Calls**: Each authenticated request includes `Authorization: Bearer <token>` header
6. **Token Validation**: Backend middleware validates JWT and attaches user info to request

---

## 🧪 Testing the API

You can test the backend API using curl or a tool like Postman:

### Register a User
```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"securepassword123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"securepassword123"}'
```

### Create a Pin (Authenticated)
```bash
curl -X POST http://localhost:5000/pins \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -d '{"description":"Beautiful waterfall","color":"#3b82f6","location":"37.7749,-122.4194","difficulty":"Easy","length":5.5,"time":2.5}'
```

### Get All Pins
```bash
curl http://localhost:5000/pins
```

---

## 🐛 Troubleshooting

### Database Connection Issues

**Error: "MySQL connection error"**
- Verify MySQL is running: `sudo systemctl status mysql` (Linux) or `brew services list` (macOS)
- Check credentials in `server/.env`
- Ensure the database `trail_db` exists: `SHOW DATABASES;` in MySQL

### CORS Errors

If you see CORS errors in the browser console:
- Ensure `CLIENT_URL` in `server/.env` matches your frontend URL (default: `http://localhost:5173`)

### Map Not Loading

If the map shows a blank screen:
- Verify `VITE_MAPBOX_TOKEN` is set in `client/.env`
- Check browser console for token-related errors
- Ensure you have a valid Mapbox access token

---

## 🎯 Features

- ✅ User registration and login with JWT authentication
- ✅ Secure password hashing with bcrypt
- ✅ Create pins on interactive Mapbox map
- ✅ View all pins with filtering by difficulty
- ✅ Edit and delete your own pins (ownership-based)
- ✅ Real-time form validation
- ✅ Responsive design with Tailwind CSS
- ✅ Toast notifications for user feedback
- ✅ Protected routes for authenticated users

---

## 📝 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- Mapbox for providing the mapping API
- shadcn/ui for the beautiful React components
- MySQL for the reliable database
- The hiking community for inspiring this project

---

## 🔗 Links

- Repository: [github.com/kisotu/trailsafe](https://github.com/kisotu/trailsafe)
- Issues: [github.com/kisotu/trailsafe/issues](https://github.com/kisotu/trailsafe/issues)
- Discussions: [github.com/kisotu/trailsafe/discussions](https://github.com/kisotu/trailsafe/discussions)

<p align="center">
  <strong>Happy Hiking! 🏔️</strong>
</p>