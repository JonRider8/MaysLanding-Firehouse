const express = require('express');
const app = express();
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const { formatEmailContent, formatConfirmationEmail } = require('./email-formatting');
const Client = require('pg').Client;

const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors());

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'Mays_Landing_FHDB',
    password: 'postgres',
    port: 5432,
});

client.connect();

// Static file serving first - serve static files at root level
app.use(express.static(path.join(__dirname, '../browser')));
app.use('/images', express.static(path.join(__dirname, '../images')));
app.use('/scripts', express.static(path.join(__dirname, '../browser/scripts')));

// Also serve static files under /api/ to match the routing structure
app.use('/api', express.static(path.join(__dirname, '../browser')));
app.use('/api/images', express.static(path.join(__dirname, '../images')));
app.use('/api/scripts', express.static(path.join(__dirname, '../browser/scripts')));

// Body parsing middleware after static files
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Email transporter configuration for hall rental forms
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: "jonpriderbiz@gmail.com",
        pass: "zvzacybisirerque"
    },
    tls: { 
        rejectUnauthorized: false 
    }
});

const apiRouter = require('./api');
app.use('/api', apiRouter);

// Route to handle hall rental form submission
app.post('/submit-rental-form', express.json(), async (req, res) => {
    console.log('Form submission received');
    console.log('Request body:', req.body);
    
    try {
        const formData = req.body;
        
        // Validate required fields
        if (!formData.name || !formData.email) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name and email are required' 
            });
        }
        
        // Format the email content
        const emailContent = formatEmailContent(formData);
        
        // Send email to hall rental coordinator
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: "jonpriderbiz@gmail.com", // Main recipient
            cc: "mousii666@gmail.com", // Copy to your email
            subject: `Hall Rental Request - ${formData.name}`,
            html: emailContent
        });
        
        // Send confirmation email to the requester
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: formData.email,
            subject: "Mays Landing Fire Company - Hall Rental Request Received",
            html: formatConfirmationEmail(formData)
        });
        
        console.log(`Hall rental request submitted by ${formData.name}`);
        res.json({ success: true, message: 'Form submitted successfully' });
        
    } catch (error) {
        console.error('Error processing form submission:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/', (req, res) => {
    res.redirect('/api/');
});

app.get('/about', (req, res) => {
    res.redirect('/api/about');
});

app.get('/events', (req, res) => {
    res.redirect('/api/events');
});

app.get('/apparel', (req, res) => {
    res.redirect('/api/apparel');
});

app.get('/education', (req, res) => {
    res.redirect('/api/education');
});

app.get('/donation', (req, res) => {
    res.redirect('/api/donation');
});

app.get('/hall-rental', (req, res) => {
    res.redirect('/api/hall-rental');
});

app.get('/join', (req, res) => {
    res.redirect('/api/join');
});

process.on('SIGTERM', () => {
    process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Mays Landing Fire Company server is running on port ${PORT}`);
  console.log(`Website: http://localhost:${PORT}`);
  console.log(`Hall rental form submissions are now handled by this server`);
  console.log(`Nodemon is watching for file changes...`);
});