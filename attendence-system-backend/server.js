const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// --- Import Routes ---
const userRoutes = require('./routes/userRoutes');
const studentRoutes = require('./routes/studentRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const adminRoutes = require('./routes/adminRoutes');
// (We will create an errorHandler middleware later)
// const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// --- Middleware ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // To accept JSON data in the body

// --- API Routes ---
app.get('/', (req, res) => {
  res.send('Attendance System API is running...');
});

// User authentication routes (login, register)
app.use('/api/users', userRoutes);

// Student-specific routes
app.use('/api/student', studentRoutes);

// Faculty-specific routes
app.use('/api/faculty', facultyRoutes);

// Admin (HOD) specific routes
app.use('/api/admin', adminRoutes);

// --- Error Handling Middleware ---
// (We will add these in a future step for cleaner error messages)
// app.use(notFound);
// app.use(errorHandler);

const PORT = process.env.PORT || 5001;

app.listen(
  PORT,
  console.log(`Server is running on port ${PORT}`)
);

