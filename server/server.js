const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();

// Middleware with detailed logging
app.use(cors());
app.use(express.json({
    verify: (req, res, buf) => {
        try {
            JSON.parse(buf);
        } catch(e) {
            res.status(400).json({ message: 'Invalid JSON' });
        }
    }
}));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// MongoDB Connection with detailed error handling
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://rp074:jrOMh07F39cAFJc0@inootbook.an4mp.mongodb.net/?retryWrites=true&w=majority&appName=iNootbook', { 
    dbName: 'librarytest',
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log('Successfully connected to MongoDB.');
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
});

// MongoDB connection error handling
mongoose.connection.on('error', (error) => {
    console.error('MongoDB error:', error);
});

// Add this to your server.js temporarily
mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to DB');
});

// Import routes
const studentRoutes = require('./routes/students');

// Routes
app.use('/api/students', studentRoutes);

// Test route
app.get('/test', (req, res) => {
    res.json({ 
        message: 'Server is running',
        mongoStatus: mongoose.connection.readyState
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error occurred:', err);
    res.status(500).json({
        message: 'An error occurred',
        error: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});