const express = require('express');
const app = express();
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const { formatEmailContent, formatConfirmationEmail, generateConfirmationCode } = require('./email-formatting');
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
        if (!formData.firstName || !formData.lastName || !formData.email) {
            return res.status(400).json({ 
                success: false, 
                message: 'First name, last name, and email are required' 
            });
        }
        
        // Generate confirmation code
        const confirmationCode = generateConfirmationCode();
        
        // Use the separate first and last name fields
        const firstName = formData.firstName.trim();
        const lastName = formData.lastName.trim();
        
        // Format times for database (ensure proper format)
        const beginTime = formData.startTime ? `${formData.startTime}:00` : null;
        const endTime = formData.endTime ? `${formData.endTime}:00` : null;

        // Insert into database
        try {
            const insertQuery = `
                INSERT INTO reservations (
                    confirmation_code, 
                    confirmation_status, 
                    first_name, 
                    last_name, 
                    email, 
                    phone_number, 
                    reservation_date, 
                    begin_time, 
                    end_time
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `;
            
            const values = [
                confirmationCode,
                'false', // confirmation_status starts as false
                firstName,
                lastName,
                formData.email,
                formData.phone,
                formData.date,
                beginTime,
                endTime
            ];
            
            await client.query(insertQuery, values);
            console.log(`Database record created for reservation: ${confirmationCode}`);
            
        } catch (dbError) {
            console.error('Database error:', dbError);
            // Continue with email sending even if database fails
        }
        
        // Format the email content
        const emailContent = formatEmailContent(formData, confirmationCode);
        
        // Send email to hall rental coordinator
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: "jonpriderbiz@gmail.com", // Main recipient
            cc: "mousii666@gmail.com", // Copy to your email
            subject: `Hall Rental Request - ${firstName} ${lastName} (${confirmationCode})`,
            html: emailContent
        });
        
        // Send confirmation email to the requester
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: formData.email,
            subject: "Mays Landing Fire Company - Hall Rental Request Received",
            html: formatConfirmationEmail(formData)
        });
        
        console.log(`Hall rental request submitted by ${firstName} ${lastName}`);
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
    client.end();
    process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Mays Landing Fire Company server is running on port ${PORT}`);
  console.log(`Website: http://localhost:${PORT}`);
  console.log(`Hall rental form submissions are now handled by this server`);
  console.log(`Nodemon is watching for file changes...`);
});