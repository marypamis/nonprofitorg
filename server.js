const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Email Configuration (Mock/Test)
// In a real app, you would use environment variables for credentials
const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: {
        user: 'ethereal.user@ethereal.email', // Placeholder
        pass: 'ethereal.pass' // Placeholder
    }
});

// Helper to send email (Mock)
const sendEmail = async (to, subject, text) => {
    console.log(`[MOCK EMAIL] To: ${to}, Subject: ${subject}, Body: ${text}`);
    // await transporter.sendMail({ from: '"Nonprofit" <info@nonprofit.org>', to, subject, text });
    return true;
};

// --- API Routes ---

// Volunteer Signup
app.post('/api/volunteer', (req, res) => {
    const { fullName, email, phone, availability, skills } = req.body;

    if (!fullName || !email) {
        return res.status(400).json({ success: false, message: 'Name and Email are required.' });
    }

    const stmt = db.prepare('INSERT INTO volunteers (fullName, email, phone, availability, skills) VALUES (?, ?, ?, ?, ?)');
    stmt.run(fullName, email, phone, availability, skills, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Database error.' });
        }

        // Send confirmation email
        sendEmail(email, 'Volunteer Confirmation', `Dear ${fullName},\n\nThank you for volunteering! We have received your application.\n\nBest,\nThe Team`);

        res.json({ success: true, message: 'Signup successful!' });
    });
    stmt.finalize();
});

// Donation
app.post('/api/donate', (req, res) => {
    const { fullName, email, amount, paymentMethod, cardNumber, cardExpiry, cardCvc } = req.body;

    if (!fullName || !email || !amount) {
        return res.status(400).json({ success: false, message: 'Name, Email, and Amount are required.' });
    }

    // In a real app, you would process the payment here using the card details.
    if (paymentMethod === 'Credit Card' && (!cardNumber || !cardExpiry || !cardCvc)) {
        return res.status(400).json({ success: false, message: 'Please provide valid card details.' });
    }

    const stmt = db.prepare('INSERT INTO donations (fullName, email, amount, paymentMethod) VALUES (?, ?, ?, ?)');
    stmt.run(fullName, email, amount, paymentMethod, function (err) {
        if (err) {
            console.error(err);
            return res.status(500).json({ success: false, message: 'Database error.' });
        }

        // Send confirmation email
        sendEmail(email, 'Donation Receipt', `Dear ${fullName},\n\nThank you for your generous donation of $${amount}!\n\nBest,\nThe Team`);

        res.json({ success: true, message: 'Donation processed successfully!' });
    });
    stmt.finalize();
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
