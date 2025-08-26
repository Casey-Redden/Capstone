# 🚀 Student Registration System Setup Guide

## Quick Start

**Option 1: Using the batch file (Windows)**
```bash
# Double-click start.bat or run in command prompt:
start.bat
```

**Option 2: Manual startup**
```bash
# Terminal 1 - Start the server
cd server
npm run dev

# Terminal 2 - Start the client  
cd client
npm start
```

## 🔧 What's Already Configured

✅ **Dependencies Installed**
- Server dependencies (Express, MongoDB, authentication)
- Client dependencies (React, routing, UI components)

✅ **Database Setup**
- MongoDB Memory Server configured (auto-starts when local MongoDB unavailable)
- Sample data seeded automatically

✅ **Environment Variables**
- JWT secrets configured
- Ports: Server (8000), Client (3000)
- Development environment ready

## 🎯 Access the Application

### Frontend (React)
- **URL**: http://localhost:3000
- Clean, whimsical UI with responsive design
- Automatic proxy to backend API

### Backend (Express API)
- **URL**: http://localhost:8000
- **Health Check**: http://localhost:8000/api/health
- RESTful API with authentication

## 👥 Demo Accounts

### Administrator Account
- **Email**: admin@university.edu  
- **Password**: Admin123!
- **Permissions**: Full system access, user management, course management

### Student Account
- **Email**: john.doe@student.edu
- **Password**: student123
- **Permissions**: Course enrollment, profile management

### Additional Student Accounts
- jane.smith@student.edu / student123
- mike.johnson@student.edu / student123
- emily.davis@student.edu / student123
- alex.wilson@student.edu / student123

## 🎓 Features to Test

### Student Features
1. **Registration & Login** - Create new accounts or use demo accounts
2. **Dashboard** - View enrolled courses, stats, and quick actions
3. **Course Catalog** - Browse, search, and filter available courses
4. **Course Enrollment** - Enroll/unenroll with capacity checking
5. **Profile Management** - Update personal information, view academic summary

### Admin Features
1. **Admin Dashboard** - System overview with statistics
2. **User Management** - Create, edit, delete user accounts
3. **Course Management** - Add, modify, remove courses
4. **Enrollment Management** - Enroll/unenroll students in courses
5. **Advanced Search** - Filter users and courses with multiple criteria

## 🐛 Troubleshooting

### Port Issues
If you get "port already in use" errors:
```bash
# Check what's using the ports
netstat -ano | findstr :8000
netstat -ano | findstr :3000

# Kill processes if needed (replace PID)
taskkill /F /PID <PID_NUMBER>
```

### Database Issues
- The app uses MongoDB Memory Server automatically
- No local MongoDB installation required
- Data persists during development session

### Client Not Loading
- Ensure both server and client are running
- Check browser console for errors
- Verify proxy settings in client/package.json

## 🔧 Development Commands

```bash
# Install all dependencies
npm run install-all

# Start both apps concurrently
npm run dev

# Start server only
npm run server

# Start client only  
npm run client

# Seed sample data
cd server && node scripts/seedData.js
```

## 📁 Project Structure

```
student-registration-app/
├── client/          # React frontend
├── server/          # Express backend
├── .env            # Environment variables
├── start.bat       # Windows startup script
└── README.md       # Project documentation
```

## 🌟 Ready to Go!

Your Student Registration System is now fully configured and ready for your capstone presentation. All rubric requirements have been implemented including:

- ✅ Express.js web server with proper routing
- ✅ React frontend with clean component structure  
- ✅ JWT/Passport authentication system
- ✅ MongoDB database with proper models
- ✅ Complete user functionality (registration, login, profiles, courses)
- ✅ Full admin functionality (user/course management)
- ✅ Search and filter features
- ✅ Environment variables and security
- ✅ Comprehensive logging and error handling
- ✅ Responsive, whimsical UI design
- ✅ Sample data for demonstration

**Enjoy exploring your fully functional Student Registration System! 🎉**