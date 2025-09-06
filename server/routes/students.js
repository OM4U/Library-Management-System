const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// Get all students
router.get('/', async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        console.log('Retrieved students:', students.length);
        res.json(students);
    } catch (err) {
        console.error('Error fetching students:', err);
        res.status(500).json({ message: 'Error fetching students', error: err.message });
    }
});

// Add new student with detailed validation
router.post('/', async (req, res) => {
    try {
        // Log the incoming request
        console.log('Received student data:', req.body);

        // Validate required fields
        const requiredFields = ['name', 'address', 'phone', 'email', 'timing'];
        const missingFields = requiredFields.filter(field => !req.body[field]);
        
        if (missingFields.length > 0) {
            return res.status(400).json({
                message: 'Missing required fields',
                fields: missingFields
            });
        }

        // Validate payment data
        if (!req.body.payment || typeof req.body.payment.amount !== 'number') {
            return res.status(400).json({
                message: 'Invalid payment data',
                details: 'Payment amount must be a number'
            });
        }

        // Create student object with validated data
        const studentData = {
            name: req.body.name.trim(),
            address: req.body.address.trim(),
            phone: req.body.phone.trim(),
            email: req.body.email.trim().toLowerCase(),
            timing: req.body.timing,
            payment: {
                amount: req.body.payment.amount,
                status: 'Pending'
            }
        };

        console.log('Creating student with validated data:', studentData);

        // Create and save the student
        const student = new Student(studentData);
        const savedStudent = await student.save();
        
        console.log('Student saved successfully:', savedStudent);
        res.status(201).json(savedStudent);
    } catch (err) {
        console.error('Error saving student:', err);
        
        // Handle validation errors
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Validation Error',
                details: Object.values(err.errors).map(e => e.message)
            });
        }
        
        // Handle duplicate key errors
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Duplicate Error',
                details: 'A student with this email already exists'
            });
        }
        
        // Handle other errors
        res.status(500).json({
            message: 'Error adding student',
            error: err.message,
            details: err
        });
    }
});

module.exports = router;