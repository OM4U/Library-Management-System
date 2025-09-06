// Global Variables
let students = [];
let expenses = [];
let activities = [];
let availableSeats = 45;

// Initialize when document loads
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    loadDashboardData();
    initializeCharts();
    setupEventListeners();
});

// Navigation Function
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = link.dataset.page;
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show target page
            pages.forEach(page => {
                page.style.display = page.id === targetPage ? 'block' : 'none';
            });

            // Special handling for specific pages
            if(targetPage === 'seating') {
                initializeSeating();
            }
        });
    });
}

// Dashboard Data Loading
function loadDashboardData() {
    // Load mock data for testing
    loadMockStudents();
    loadMockExpenses();
    loadMockActivities();
    updateDashboardStats();
}

// Student Management Functions
function handleAddStudent(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const student = {
        id: 'ST' + (students.length + 1).toString().padStart(4, '0'),
        name: formData.get('name'),
        address: formData.get('address'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        timing: formData.get('timing'),
        seatNo: formData.get('seat'),
        joinDate: formData.get('joinDate'),
        paymentStatus: formData.get('paymentStatus'),
        paymentAmount: formData.get('payment')
    };

    students.push(student);
    updateAvailableSeats(student.timing);
    addActivity('new_student', `New student ${student.name} registered`);
    form.reset();
    showAlert('success', 'Student added successfully!');
}

function updateAvailableSeats(timing) {
    const seatsCard = document.querySelector('.stat-card:nth-child(2)');
    const seatsNumber = seatsCard.querySelector('.stat-number');
    let currentSeats = parseInt(seatsNumber.textContent);
    
    if(timing === 'Full Time') {
        currentSeats -= 1;
    } else {
        if(this.halfSeatCount === undefined) this.halfSeatCount = 0;
        this.halfSeatCount += 1;
        if(this.halfSeatCount === 2) {
            currentSeats -= 1;
            this.halfSeatCount = 0;
        }
    }
    
    seatsNumber.textContent = currentSeats;
    updateDashboardStats();
}

// Seating Management
function initializeSeating() {
    const seatingContainer = document.querySelector('.seating-container');
    seatingContainer.innerHTML = ''; // Clear existing seats
    
    for (let i = 1; i <= 45; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        
        const student = students.find(s => s.seatNo === i.toString());
        
        seat.innerHTML = `
            <span class="seat-number">${i}</span>
            <div class="seat-info">
                <h4>Seat ${i}</h4>
                ${student ? `
                    <p class="student-name">Student: ${student.name}</p>
                    <p class="timing">Timing: ${student.timing}</p>
                    <p class="contact">Contact: ${student.phone}</p>
                ` : '<p class="seat-status">Available</p>'}
            </div>
        `;
        
        if(student) {
            if(student.timing === 'Full Time') {
                seat.classList.add('full');
            } else {
                seat.classList.add(student.timing.toLowerCase());
            }
        }
        
        seat.addEventListener('click', () => showSeatDetails(i));
        seatingContainer.appendChild(seat);
    }
}

// Expense Management
function handleAddExpense(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    
    const expense = {
        id: 'EXP' + (expenses.length + 1).toString().padStart(4, '0'),
        description: formData.get('description'),
        amount: parseFloat(formData.get('amount')),
        date: formData.get('date'),
        category: formData.get('category')
    };

    expenses.push(expense);
    updateExpensesList();
    updateExpenseCharts();
    form.reset();
    showAlert('success', 'Expense added successfully!');
}

function editExpense(element) {
    const expenseItem = element.closest('.expense-item');
    expenseItem.classList.add('edit-mode');
    const details = expenseItem.querySelector('.expense-item-details');
    const amount = expenseItem.querySelector('.amount');
    
    const currentDescription = details.querySelector('h4').textContent;
    const currentCategory = details.querySelector('p').textContent;
    const currentAmount = amount.textContent.replace('₹', '');
    
    details.innerHTML = `
        <input type="text" value="${currentDescription}" class="edit-description">
        <select class="edit-category">
            <option ${currentCategory === 'Utilities' ? 'selected' : ''}>Utilities</option>
            <option ${currentCategory === 'Maintenance' ? 'selected' : ''}>Maintenance</option>
            <option ${currentCategory === 'Supplies' ? 'selected' : ''}>Supplies</option>
            <option ${currentCategory === 'Others' ? 'selected' : ''}>Others</option>
        </select>
    `;
    
    amount.innerHTML = `
        <input type="number" value="${currentAmount}" class="edit-amount">
        <div class="edit-actions">
            <button onclick="saveExpenseEdit(this)" class="btn-icon"><i class="fas fa-save"></i></button>
            <button onclick="cancelExpenseEdit(this)" class="btn-icon"><i class="fas fa-times"></i></button>
        </div>
    `;
}

// Activity Tracking
function addActivity(type, description) {
    const activity = {
        type,
        description,
        timestamp: new Date()
    };
    
    activities.unshift(activity);
    if(activities.length > 10) activities.pop(); // Keep only last 10 activities
    updateActivityList();
}

// Charts Initialization
function initializeCharts() {
    initializeRevenueChart();
    initializeDistributionChart();
    initializeExpenseChart();
}

function initializeRevenueChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Revenue',
                data: [65000, 75000, 68000, 78500, 82000, 85000],
                borderColor: '#5995fd',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function initializeDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Full Time', 'Morning', 'Evening'],
            datasets: [{
                data: [45, 30, 25],
                backgroundColor: ['#2fb344', '#ffa500', '#5995fd']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Utility Functions
function showAlert(type, message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${type}`;
    alertDiv.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 3000);
}

function downloadCSV(data, filename) {
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
}

function convertToCSV(array) {
    const header = Object.keys(array[0]);
    const rows = [
        header.join(','),
        ...array.map(obj => header.map(key => obj[key]).join(','))
    ];
    return rows.join('\n');
}

// Event Listeners Setup
function setupEventListeners() {
    // Student Form
    document.querySelector('.student-form')?.addEventListener('submit', handleAddStudent);
    
    // Expense Form
    document.querySelector('.expense-form')?.addEventListener('submit', handleAddExpense);
    
    // Search Functionality
    document.getElementById('studentSearch')?.addEventListener('input', handleSearch);
    
    // Download Buttons
    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.dataset.type;
            switch(type) {
                case 'students':
                    downloadCSV(students, 'students.csv');
                    break;
                case 'expenses':
                    downloadCSV(expenses, 'expenses.csv');
                    break;
                case 'activities':
                    downloadCSV(activities.slice(0, 10), 'recent_activities.csv');
                    break;
            }
        });
    });
}

// Mock Data Loading Functions
function loadMockStudents() {
    students = [
        {
            id: 'ST0001',
            name: 'John Doe',
            timing: 'Full Time',
            phone: '9876543210',
            email: 'john@example.com',
            seatNo: '1',
            paymentStatus: 'paid'
        },
        // Add more mock students
    ];
}

function loadMockExpenses() {
    expenses = [
        {
            id: 'EXP001',
            description: 'Electricity Bill',
            amount: 5000,
            date: '2025-09-03',
            category: 'Utilities'
        },
        // Add more mock expenses
    ];
}

function loadMockActivities() {
    activities = [
        {
            type: 'new_student',
            description: 'New student John Doe registered',
            timestamp: new Date()
        },
        // Add more mock activities
    ];
}

// Update Dashboard Stats
function updateDashboardStats() {
    // Update total students
    document.querySelector('.stat-card:nth-child(1) .stat-number').textContent = students.length;
    
    // Update monthly revenue
    const totalRevenue = students.reduce((sum, student) => sum + parseFloat(student.paymentAmount || 0), 0);
    document.querySelector('.stat-card:nth-child(3) .stat-number').textContent = '₹' + totalRevenue.toLocaleString();
    
    // Update pending payments
    const pendingPayments = students.filter(s => s.paymentStatus === 'pending').length;
    document.querySelector('.stat-card:nth-child(4) .stat-number').textContent = pendingPayments;
}