const express = require('express');
const session = require('express-session');
const app = express();
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const bcrypt = require('bcryptjs');
const { formatEmailContent, formatConfirmationEmail, formatCancellationCustomerEmail, formatCancellationCoordinatorEmail, formatJoinApplicationEmail, formatJoinConfirmationEmail, generateConfirmationCode } = require('./email-formatting');
const Client = require('pg').Client;

const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors());

// Session configuration
app.use(session({
    secret: 'mays-landing-fire-company-admin-secret-2024', // Change this to a secure random string in production
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'Mays_Landing_FHDB',
    password: 'postgres',
    port: 5432,
});

// Connect to PostgreSQL with proper error handling
client.connect()
    .then(() => {
        console.log('Connected to PostgreSQL database');
    })
    .catch(err => {
        console.error('PostgreSQL connection error:', err.message);
        console.log('Server will continue without database functionality');
        // Don't exit the process - let the server run without DB
    });

// Handle PostgreSQL connection errors gracefully
client.on('error', (err) => {
    console.error('PostgreSQL client error:', err);
});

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

const createMainRouter = require('./main-routes');

// Authentication middleware for admin routes
function requireAuth(req, res, next) {
    if (req.session && req.session.authenticated) {
        return next();
    } else {
        return res.redirect('/admin/login');
    }
}

// Middleware to protect all admin routes except login
app.use('/admin', (req, res, next) => {
    // Allow access to login page without authentication
    if (req.path === '/login') {
        return next();
    }
    
    // All other admin routes require authentication
    return requireAuth(req, res, next);
});

// Also protect /api/admin routes
app.use('/api/admin', (req, res, next) => {
    // Allow access to login page without authentication
    if (req.path === '/login') {
        return next();
    }
    
    // All other admin routes require authentication
    return requireAuth(req, res, next);
});

// Create main router with authentication middleware
const mainRouter = createMainRouter(requireAuth);

// Mount the main router on /api
app.use('/api', mainRouter);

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

// Route to handle join application form submission
app.post('/submit-join-application', express.json(), async (req, res) => {
    console.log('Join application submission received');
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
        
        // Format the join application email content
        const emailContent = formatJoinApplicationEmail(formData);
        
        // Send email to recruitment coordinator (same as hall coordinator)
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: "jonpriderbiz@gmail.com", // Main recipient (hall coordinator email)
            cc: "mousii666@gmail.com", // Copy to your email
            subject: `New Volunteer Application - ${formData.firstName} ${formData.lastName}`,
            html: emailContent
        });
        
        // Send confirmation email to the applicant
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: formData.email,
            subject: "Mays Landing Fire Company - Volunteer Application Received",
            html: formatJoinConfirmationEmail(formData)
        });
        
        console.log(`Join application submitted by ${formData.firstName} ${formData.lastName}`);
        res.json({ success: true, message: 'Application submitted successfully! We will contact you soon.' });
        
    } catch (error) {
        console.error('Error processing join application:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Route to handle reservation lookup for cancellation
app.post('/lookup-reservations', express.json(), async (req, res) => {
    console.log('Reservation lookup request received');
    console.log('Request body:', req.body);
    
    try {
        const { firstName, lastName, email } = req.body;
        
        // Validate required fields
        if (!firstName || !lastName || !email) {
            return res.status(400).json({ 
                success: false, 
                message: 'First name, last name, and email are required' 
            });
        }
        
        // Query database for matching reservations
        const query = `
            SELECT confirmation_code, reservation_date, begin_time, end_time
            FROM reservations 
            WHERE LOWER(first_name) = LOWER($1) 
            AND LOWER(last_name) = LOWER($2) 
            AND LOWER(email) = LOWER($3)
            AND reservation_date >= CURRENT_DATE
            ORDER BY reservation_date ASC
        `;
        
        const values = [firstName.trim(), lastName.trim(), email.trim()];
        const result = await client.query(query, values);
        
        console.log(`Found ${result.rows.length} reservations for ${firstName} ${lastName}`);
        
        res.json({ 
            success: true, 
            reservations: result.rows 
        });
        
    } catch (error) {
        console.error('Error looking up reservations:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Route to handle cancellation form submission
app.post('/submit-cancellation-form', express.json(), async (req, res) => {
    console.log('Cancellation form submission received');
    console.log('Request body:', req.body);
    
    try {
        const { firstName, lastName, cancelEmail, selectedReservations, cancelReason } = req.body;
        
        // Validate required fields
        if (!firstName || !lastName || !cancelEmail || !selectedReservations || selectedReservations.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required and at least one reservation must be selected' 
            });
        }
        
        // Get reservation details for the selected confirmation codes
        const placeholders = selectedReservations.map((_, index) => `$${index + 1}`).join(',');
        const query = `
            SELECT confirmation_code, reservation_date, begin_time, end_time, first_name, last_name, email
            FROM reservations 
            WHERE confirmation_code IN (${placeholders})
        `;
        
        const result = await client.query(query, selectedReservations);
        const reservations = result.rows;
        
        if (reservations.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'No reservations found with the provided confirmation codes' 
            });
        }
        
        // Format cancellation emails
        const customerEmail = formatCancellationCustomerEmail(firstName, lastName, reservations, cancelReason);
        const coordinatorEmail = formatCancellationCoordinatorEmail(firstName, lastName, cancelEmail, reservations, cancelReason);
        
        // Send email to customer
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: cancelEmail,
            subject: "Mays Landing Fire Company - Reservation Cancellation Confirmation",
            html: customerEmail
        });
        
        // Send email to coordinator
        await transporter.sendMail({
            from: "jonpriderbiz@gmail.com",
            to: "jonpriderbiz@gmail.com", // Main recipient
            cc: "mousii666@gmail.com", // Copy to your email
            subject: `Hall Rental Cancellation - ${firstName} ${lastName} (${reservations.length} reservation${reservations.length > 1 ? 's' : ''})`,
            html: coordinatorEmail
        });
        
        // Delete the cancelled reservations from the database
        try {
            const deleteQuery = `DELETE FROM reservations WHERE confirmation_code IN (${placeholders})`;
            const deleteResult = await client.query(deleteQuery, selectedReservations);
            console.log(`Deleted ${deleteResult.rowCount} reservation(s) from database`);
        } catch (dbError) {
            console.error('Error deleting reservations from database:', dbError);
            // Note: Emails have already been sent, so we don't want to fail the request
            // Log the error but continue with success response
        }
        
        console.log(`Cancellation request submitted by ${firstName} ${lastName} for ${reservations.length} reservation(s)`);
        res.json({ success: true, message: 'Cancellation request submitted successfully' });
        
    } catch (error) {
        console.error('Error processing cancellation request:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Route to handle admin login authentication
app.post('/admin-login', express.json(), async (req, res) => {
    console.log('Admin login attempt received');
    console.log('Request body:', req.body);
    
    try {
        const { username, password } = req.body;
        
        // Validate required fields
        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username and password are required' 
            });
        }
        
        // Query the admin_users table for matching username
        const query = `
            SELECT username, password_hash
            FROM admin_users 
            WHERE LOWER(username) = LOWER($1) AND is_active = true
        `;
        
        const result = await client.query(query, [username.trim()]);
        
        if (result.rows.length === 0) {
            console.log(`Login failed: User '${username}' not found or inactive`);
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }
        
        const user = result.rows[0];
        
        // Compare the provided password with the stored hash using bcrypt
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!passwordMatch) {
            console.log(`Login failed: Invalid password for user '${username}'`);
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }
        
        // Successful authentication
        console.log(`Login successful for user '${username}'`);
        
        // Create session
        req.session.authenticated = true;
        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email
        };
        
        // Return success with user info (excluding password hash)
        res.json({ 
            success: true, 
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
        
    } catch (error) {
        console.error('Error processing admin login:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Admin logout endpoint
app.post('/admin-logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.status(500).json({ success: false, message: 'Error logging out' });
        }
        
        res.clearCookie('connect.sid'); // Clear the session cookie
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Admin reservation management endpoints
app.get('/admin-reservations', requireAuth, async (req, res) => {
    try {
        const { status, period } = req.query;
        let query = '';
        let values = [];
        
        if (status === 'confirmed') {
            query = `
                SELECT confirmation_code, first_name, last_name, email, phone_number, 
                       reservation_date, begin_time, end_time, confirmation_status
                FROM reservations 
                WHERE confirmation_status = 'true' 
                AND reservation_date >= CURRENT_DATE
                ORDER BY reservation_date ASC, begin_time ASC
            `;
        } else if (status === 'pending') {
            query = `
                SELECT confirmation_code, first_name, last_name, email, phone_number, 
                       reservation_date, begin_time, end_time, confirmation_status
                FROM reservations 
                WHERE confirmation_status = 'false' 
                AND reservation_date >= CURRENT_DATE
                ORDER BY reservation_date ASC, begin_time ASC
            `;
        } else if (period === 'recent') {
            query = `
                SELECT confirmation_code, first_name, last_name, email, phone_number, 
                       reservation_date, begin_time, end_time, confirmation_status
                FROM reservations 
                WHERE confirmation_status = 'true' 
                AND reservation_date < CURRENT_DATE
                AND reservation_date >= CURRENT_DATE - INTERVAL '3 months'
                ORDER BY reservation_date DESC, begin_time ASC
            `;
        } else {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid query parameters' 
            });
        }
        
        const result = await client.query(query, values);
        
        res.json({
            success: true,
            reservations: result.rows
        });
        
    } catch (error) {
        console.error('Error fetching reservations:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.post('/admin-confirm-reservation', requireAuth, express.json(), async (req, res) => {
    try {
        const { confirmationCode } = req.body;
        
        if (!confirmationCode) {
            return res.status(400).json({ 
                success: false, 
                message: 'Confirmation code is required' 
            });
        }
        
        // Check if reservation exists and is not already confirmed
        const checkQuery = `
            SELECT confirmation_code, first_name, last_name, confirmation_status 
            FROM reservations 
            WHERE confirmation_code = $1
        `;
        
        const checkResult = await client.query(checkQuery, [confirmationCode.trim()]);
        
        if (checkResult.rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Reservation not found' 
            });
        }
        
        const reservation = checkResult.rows[0];
        
        if (reservation.confirmation_status === 'true') {
            return res.status(400).json({ 
                success: false, 
                message: 'Reservation is already confirmed' 
            });
        }
        
        // Update reservation to confirmed
        const updateQuery = `
            UPDATE reservations 
            SET confirmation_status = 'true' 
            WHERE confirmation_code = $1
        `;
        
        await client.query(updateQuery, [confirmationCode.trim()]);
        
        console.log(`Reservation confirmed: ${confirmationCode} for ${reservation.first_name} ${reservation.last_name}`);
        
        res.json({ 
            success: true, 
            message: 'Reservation confirmed successfully',
            reservation: {
                confirmationCode: confirmationCode,
                firstName: reservation.first_name,
                lastName: reservation.last_name
            }
        });
        
    } catch (error) {
        console.error('Error confirming reservation:', error);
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

// Apply authentication middleware to root-level admin redirects
app.get('/admin/login', (req, res) => {
    // If user is already authenticated, redirect to dashboard
    if (req.session && req.session.authenticated) {
        return res.redirect('/api/admin/dashboard');
    }
    res.redirect('/api/admin/login');
});

app.get('/admin/dashboard', requireAuth, (req, res) => {
    res.redirect('/api/admin/dashboard');
});

// API endpoint to fetch articles by section_id
app.get('/api/articles/:sectionId', async (req, res) => {
    try {
        const sectionId = parseInt(req.params.sectionId);
        console.log('Fetching articles for section ID:', sectionId);
        
        if (isNaN(sectionId)) {
            return res.status(400).json({ success: false, message: 'Invalid section ID' });
        }
        
        // Query articles from the database
        const query = `
            SELECT article_id, section_id, title, content, author, published_at, is_published
            FROM articles 
            WHERE section_id = $1 AND is_published = true 
            ORDER BY published_at ASC
        `;
        
        console.log('Executing query:', query, 'with sectionId:', sectionId);
        const result = await client.query(query, [sectionId]);
        console.log('Query result:', result.rows.length, 'articles found');
        
        res.json({
            success: true,
            articles: result.rows
        });
        
    } catch (error) {
        console.error('Error fetching articles:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET endpoint for a single article by ID - admin only
app.get('/api/article/:articleId', requireAuth, async (req, res) => {
    try {
        const articleId = parseInt(req.params.articleId);
        console.log('Fetching article with ID:', articleId);
        
        if (isNaN(articleId)) {
            return res.status(400).json({ success: false, message: 'Invalid article ID' });
        }
        
        // Query single article from the database
        const query = `
            SELECT article_id, section_id, title, content, author, published_at, is_published
            FROM articles 
            WHERE article_id = $1
        `;
        
        const result = await client.query(query, [articleId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Article not found' });
        }
        
        res.json({
            success: true,
            article: result.rows[0]
        });
        
    } catch (error) {
        console.error('Error fetching article:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// DELETE endpoint for articles - admin only
app.delete('/api/articles/:articleId', requireAuth, async (req, res) => {
    try {
        const articleId = parseInt(req.params.articleId);
        console.log('Deleting article with ID:', articleId);
        
        if (isNaN(articleId)) {
            return res.status(400).json({ success: false, message: 'Invalid article ID' });
        }
        
        // Delete the article from the database
        const query = 'DELETE FROM articles WHERE article_id = $1';
        const result = await client.query(query, [articleId]);
        
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Article not found' });
        }
        
        console.log(`Successfully deleted article with ID: ${articleId}`);
        res.json({
            success: true,
            message: 'Article deleted successfully'
        });
        
    } catch (error) {
        console.error('Error deleting article:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST endpoint for creating new articles - admin only
app.post('/api/articles', requireAuth, async (req, res) => {
    try {
        const { section_id, title, content, author } = req.body;
        console.log('Creating new article:', { section_id, title, author });
        
        // Validate required fields
        if (!section_id || !title || !content || !author) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields: section_id, title, content, and author are required' 
            });
        }
        
        // Insert the new article into the database
        const query = `
            INSERT INTO articles (section_id, title, content, author, is_published, published_at) 
            VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
            RETURNING article_id, section_id, title, content, author, published_at, is_published
        `;
        
        const result = await client.query(query, [section_id, title, content, author, true]);
        
        if (result.rows.length === 0) {
            return res.status(500).json({ success: false, message: 'Failed to create article' });
        }
        
        const newArticle = result.rows[0];
        console.log(`Successfully created article with ID: ${newArticle.article_id}`);
        
        res.json({
            success: true,
            message: 'Article created successfully',
            article: newArticle
        });
        
    } catch (error) {
        console.error('Error creating article:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// PUT endpoint for updating articles - admin only
app.put('/api/articles/:articleId', requireAuth, async (req, res) => {
    try {
        const articleId = parseInt(req.params.articleId);
        const { title, content, author } = req.body;
        console.log('Updating article with ID:', articleId, { title, author });
        
        if (isNaN(articleId)) {
            return res.status(400).json({ success: false, message: 'Invalid article ID' });
        }
        
        // Validate required fields
        if (!title || !content || !author) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields: title, content, and author are required' 
            });
        }
        
        // Update the article in the database
        const query = `
            UPDATE articles 
            SET title = $2, content = $3, author = $4, updated_at = CURRENT_TIMESTAMP 
            WHERE article_id = $1
            RETURNING article_id, section_id, title, content, author, published_at, is_published, updated_at
        `;
        
        const result = await client.query(query, [articleId, title, content, author]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Article not found' });
        }
        
        const updatedArticle = result.rows[0];
        console.log(`Successfully updated article with ID: ${updatedArticle.article_id}`);
        
        res.json({
            success: true,
            message: 'Article updated successfully',
            article: updatedArticle
        });
        
    } catch (error) {
        console.error('Error updating article:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Protect any other admin routes at root level
app.use('/admin/*', requireAuth);

process.on('SIGTERM', () => {
    client.end();
    process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Mays Landing Fire Company server is running on port ${PORT}`);
  console.log(`Website: http://localhost:${PORT}`);
  console.log(`Server restarted at ${new Date().toLocaleString()}`);
});