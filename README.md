# Big Brain University 🧠🎓

A comprehensive full-stack web application for managing student course registrations with separate interfaces for students and administrators. Built with modern technologies and featuring a clean, whimsical design with hilariously creative courses.

## 📚 FOR WEB DEVELOPMENT STUDENTS

This project serves as an educational example demonstrating:

### **Frontend Technologies & Concepts:**
- **React.js** - Modern functional components with hooks
- **React Router** - Client-side routing and navigation
- **React Context** - Global state management for authentication
- **React Hook Form** - Form handling and validation
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API communication
- **Component Architecture** - Reusable UI components and layouts

### **Backend Technologies & Concepts:**
- **Node.js & Express.js** - Server-side JavaScript and web framework
- **MongoDB & Mongoose** - NoSQL database with ODM
- **JWT Authentication** - Token-based authentication system
- **Bcrypt** - Password hashing and security
- **Middleware Patterns** - Express middleware for validation, auth, logging
- **RESTful API Design** - Standard HTTP methods and status codes
- **Error Handling** - Comprehensive error management strategies

### **Full-Stack Integration:**
- **Authentication Flow** - Complete login/logout system
- **Role-Based Access Control** - Different permissions for students vs admins
- **CRUD Operations** - Create, Read, Update, Delete patterns
- **Database Relations** - User enrollments and course management
- **Real-time Updates** - Dynamic UI updates based on data changes

### **Development Best Practices:**
- **Code Organization** - Modular file structure and separation of concerns
- **Environment Configuration** - Environment variables and configuration management
- **Input Validation** - Client-side and server-side validation
- **Security Implementation** - Authentication, authorization, and data protection
- **Error Handling** - User-friendly error messages and logging
- **Code Comments** - Comprehensive documentation for learning

This codebase is heavily commented to help students understand each concept and see how all the pieces work together in a real-world application.

## 🌟 Features

### 👨‍🎓 Student Features
- **User Registration & Authentication** - Secure account creation and login
- **Course Catalog** - Browse and search available courses with filtering
- **Course Enrollment** - Enroll/unenroll in courses with capacity checking
- **Personal Dashboard** - View enrolled courses, schedule, and academic progress
- **Profile Management** - Update personal information and view academic summary
- **Financial Overview** - Track total tuition and credit hours

### 👨‍💼 Admin Features
- **User Management** - Create, edit, and delete user accounts
- **Course Management** - Add, modify, and remove courses from the catalog
- **Enrollment Management** - Enroll/unenroll students in courses
- **System Overview** - Dashboard with statistics and insights
- **Advanced Filtering** - Search and filter users and courses
- **Bulk Operations** - Manage multiple users and courses efficiently

### 🔒 Security Features
- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt encryption for user passwords
- **Role-Based Access** - Separate permissions for students and admins
- **Input Validation** - Comprehensive server-side validation with Joi
- **Rate Limiting** - Protection against brute force attacks
- **Security Headers** - Helmet.js for additional security

## 🏗️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database with Mongoose ODM
- **Passport.js** - Authentication middleware
- **JWT** - JSON Web Tokens for stateless authentication
- **Bcrypt** - Password hashing
- **Winston** - Logging framework
- **Joi** - Data validation
- **Helmet** - Security middleware

### Frontend
- **React** - Modern JavaScript library for UI
- **React Router** - Client-side routing
- **React Hook Form** - Form handling and validation
- **Axios** - HTTP client for API requests
- **React Hot Toast** - Toast notifications
- **Lucide React** - Beautiful icon library
- **CSS Custom Properties** - Modern styling approach

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd student-registration-app
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   npm run install-server
   
   # Install client dependencies
   npm run install-client
   ```

3. **Environment Setup**
   - Copy `.env.example` to `.env`
   - Update the environment variables:
   ```env
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/student_registration
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   ADMIN_EMAIL=admin@university.edu
   ADMIN_PASSWORD=Admin123!
   LOG_LEVEL=info
   ```

4. **Start MongoDB**
   - Ensure MongoDB is running on your system
   - Or use a cloud MongoDB service like MongoDB Atlas

5. **Seed the Database (Optional)**
   ```bash
   cd server
   node scripts/seedData.js
   ```
   This creates sample users and courses for testing.

6. **Start the Application**
   ```bash
   # Start both server and client concurrently
   npm run dev
   
   # Or start them separately
   npm run server  # Backend on http://localhost:5000
   npm run client  # Frontend on http://localhost:3000
   ```

## 🧪 Demo Accounts

After seeding the database, you can use these accounts:

**Administrator:**
- Email: `admin@university.edu`
- Password: `Admin123!`

**Student:**
- Email: `john.doe@student.edu`
- Password: `student123`

## 📁 Project Structure

```
student-registration-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   └── ...
│   └── package.json
├── server/                 # Express backend
│   ├── config/            # Configuration files
│   ├── middleware/        # Custom middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── scripts/           # Utility scripts
│   ├── utils/             # Helper functions
│   └── server.js          # Main server file
├── .env                   # Environment variables
├── README.md
└── package.json          # Root package.json
```

## 🎨 Design Philosophy

The application features a clean and whimsical design with:
- **Modern UI Components** - Custom-styled form elements and buttons
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Consistent Color Scheme** - Professional indigo and purple gradients
- **Intuitive Navigation** - Clear user flows for both students and admins
- **Accessibility** - Proper semantic HTML and keyboard navigation
- **Visual Feedback** - Loading states, success/error messages, and animations

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)
- `POST /api/users/:userId/enroll/:courseId` - Enroll user in course (admin only)

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (admin only)
- `PUT /api/courses/:id` - Update course (admin only)
- `DELETE /api/courses/:id` - Delete course (admin only)
- `POST /api/courses/:id/enroll` - Enroll in course (student)

## 📊 Database Schema

### User Model
- Personal information (name, email, phone, address)
- Authentication data (password hash, role)
- Academic data (student ID, enrolled courses)
- Timestamps and status flags

### Course Model
- Course details (code, title, description, credits)
- Scheduling information (days, times, location)
- Enrollment data (capacity, enrolled students)
- Prerequisites and academic terms

## 🚢 Deployment

### Production Build
```bash
# Build the React app
npm run build

# Set environment to production
export NODE_ENV=production

# Start the server
npm start
```

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use a strong `JWT_SECRET`
- Configure production MongoDB URI
- Set appropriate CORS origins

## 🔍 Testing

The application includes comprehensive error handling and logging:
- **Server Logs** - Winston logging with file rotation
- **Error Handling** - Centralized error middleware
- **Validation** - Input validation on all endpoints
- **Security** - Rate limiting and security headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙋‍♂️ Support

For questions or issues:
1. Check the existing issues on GitHub
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**Built with ❤️ for educational purposes**