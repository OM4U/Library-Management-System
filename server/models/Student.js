const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true
    },
    timing: {
        type: String,
        required: [true, 'Timing is required'],
        enum: {
            values: ['Full Time', 'Morning', 'Evening'],
            message: 'Invalid timing option'
        }
    },
    payment: {
        amount: {
            type: Number,
            required: [true, 'Payment amount is required'],
            min: [0, 'Payment amount cannot be negative']
        },
        status: {
            type: String,
            enum: ['Paid', 'Pending'],
            default: 'Pending'
        }
    }
}, {
    timestamps: true
});

// Pre-save middleware for validation
studentSchema.pre('save', function(next) {
    console.log('Saving student:', this);
    next();
});

module.exports = mongoose.model('Student', studentSchema);