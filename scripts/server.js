const fs = require('fs');
const express = require('express');
const session = require('express-session');
const app = express();
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const bcrypt = require('bcryptjs');
const { formatEmailContent, formatConfirmationEmail, formatCancellationCustomerEmail, formatCancellationCoordinatorEmail, formatJoinApplicationEmail, formatJoinConfirmationEmail, formatDonationReceiptEmail, generateConfirmationCode } = require('./email-formatting');
const Client = require('pg').Client;
const stripe = require('stripe')('sk_test_51S5vTURyw7xFhn7CPq9t3O5iHwNCxa7asDE9QAKLyCFVABGidtiLfIdpCUf3wxIsubOp8vYsrS8O4uGRperOcmX000ZcgQ8eOt');
const multer = require('multer');
const upload = getCarouselImageUpload();

const PORT = process.env.PORT || 3001;

const STRIPE_WEBHOOK_SECRET = 'whsec_f7ec341d5d7d98c6ad90e033bc49ff1f06e7cb26b3ed950ad0d0afb1a4899f8c';

// Basic middleware
app.use(cors());

// IMPORTANT: Webhook endpoint must be BEFORE express.json() middleware
// because Stripe webhooks need the raw body
app.post('/webhook/stripe', express.raw({type: 'application/json'}), (req, res) => {
    console.log('Webhook received from Stripe');
    
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        // If we have a webhook secret, verify the signature
        if (STRIPE_WEBHOOK_SECRET) {
            event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
        } else {
            // For testing without webhook secret verification
            event = JSON.parse(req.body.toString());
            console.log('Webhook signature verification skipped (no secret configured)');
        }
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log('Event type:', event.type);
    console.log('Event ID:', event.id);

    // Handle the payment_intent.succeeded event
    if (event.type === 'payment_intent.succeeded') {
        handlePaymentSuccess(event.data.object);
    }

    res.json({received: true});
});

// Function to handle successful payments
async function handlePaymentSuccess(paymentIntent) {
    try {
        console.log('=== PAYMENT SUCCESS HANDLER ===');
        console.log('Payment Intent ID:', paymentIntent.id);
        console.log('Amount:', paymentIntent.amount / 100); // Convert from cents
        console.log('Customer ID:', paymentIntent.customer);

        // Retrieve the checkout session associated with this payment intent
        const sessions = await stripe.checkout.sessions.list({
            payment_intent: paymentIntent.id,
            limit: 1
        });

        if (sessions.data.length === 0) {
            console.log('No checkout session found for payment intent:', paymentIntent.id);
            return;
        }

        const session = sessions.data[0];
        console.log('Found checkout session:', session.id);

        // Get customer details and custom fields from the session
        const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
            expand: ['customer']
        });

        console.log('Session details:', {
            customer_email: fullSession.customer_details?.email,
            custom_fields: fullSession.custom_fields
        });

        // Extract custom fields data
        let fullLegalName = null;
        if (fullSession.custom_fields && fullSession.custom_fields.length > 0) {
            fullSession.custom_fields.forEach(field => {
                if (field.key === 'full_legal_name') {
                    fullLegalName = field.text?.value || null;
                }
            });
        }

        // Send donation receipt email
        if (fullSession.customer_details?.email) {
            await sendDonationReceipt({
                email: fullSession.customer_details.email,
                fullLegalName: fullLegalName,
                billingAddress: fullSession.customer_details?.address,
                amount: paymentIntent.amount / 100, // Convert from cents
                sessionId: session.id,
                paymentIntentId: paymentIntent.id
            });
        } else {
            console.error('No customer email found in session');
        }

    } catch (error) {
        console.error('Error handling payment success:', error);
    }
}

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
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: 'jonpriderbiz@gmail.com',
        pass: 'zvzacybisirerque'
    },
    tls: { 
        rejectUnauthorized: false 
    }
});

// Function to send donation receipt email
async function sendDonationReceipt(donationData) {
    try {
        console.log('=== DONATION RECEIPT EMAIL FUNCTION ===');
        console.log('Raw donation data received:', donationData);
        
        const { email, fullLegalName, amount, sessionId, paymentIntentId } = donationData;
        
        // Validate required data
        if (!email) {
            console.error('❌ Missing email address');
            return;
        }
        if (!amount || amount <= 0) {
            console.error('❌ Missing or invalid amount:', amount);
            return;
        }
        
        // Format the current date
        const systemDate = new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        // Format the amount to 2 decimal places
        const formattedAmount = parseFloat(amount).toFixed(2);
        
        console.log('✅ Email data prepared:', {
            email,
            fullLegalName: fullLegalName || 'Not provided',
            amount: formattedAmount,
            systemDate,
            sessionId,
            paymentIntentId: paymentIntentId || 'N/A'
        });
        
        // Generate the email content
        console.log('📧 Generating email content...');
        const emailContent = formatDonationReceiptEmail(fullLegalName, formattedAmount, systemDate);
        console.log('📧 Email content generated, length:', emailContent.length, 'characters');
        
        // Send email to donor
        console.log('📤 Attempting to send email via transporter...');
        await transporter.sendMail({
            from: 'jonpriderbiz@gmail.com',
            to: email,
            subject: 'Thank You for Your Donation to Mays Landing Fire Department',
            html: emailContent
        });
        
        console.log(`✅ SUCCESS: Donation receipt sent to ${email} for $${formattedAmount}`);
        
    } catch (error) {
        console.error('❌ ERROR in sendDonationReceipt:', error);
        console.error('Error details:', {
            message: error.message,
            stack: error.stack
        });
        // Don't throw error - we don't want to fail the donation process if email fails
    }
}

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
            from: 'jonpriderbiz@gmail.com',
            to: 'jonpriderbiz@gmail.com', // Main recipient
            cc: 'mousii666@gmail.com', // Copy to your email
            subject: `Hall Rental Request - ${firstName} ${lastName} (${confirmationCode})`,
            html: emailContent
        });
        
        // Send confirmation email to the requester
        await transporter.sendMail({
            from: 'jonpriderbiz@gmail.com',
            to: formData.email,
            subject: 'Mays Landing Fire Company - Hall Rental Request Received',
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
            from: 'jonpriderbiz@gmail.com',
            to: 'jonpriderbiz@gmail.com', // Main recipient (hall coordinator email)
            cc: 'mousii666@gmail.com', // Copy to your email
            subject: `New Volunteer Application - ${formData.firstName} ${formData.lastName}`,
            html: emailContent
        });
        
        // Send confirmation email to the applicant
        await transporter.sendMail({
            from: 'jonpriderbiz@gmail.com',
            to: formData.email,
            subject: 'Mays Landing Fire Company - Volunteer Application Received',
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
            from: 'jonpriderbiz@gmail.com',
            to: cancelEmail,
            subject: 'Mays Landing Fire Company - Reservation Cancellation Confirmation',
            html: customerEmail
        });
        
        // Send email to coordinator
        await transporter.sendMail({
            from: 'jonpriderbiz@gmail.com',
            to: 'jonpriderbiz@gmail.com', // Main recipient
            cc: 'mousii666@gmail.com', // Copy to your email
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

// Test endpoint to manually trigger donation receipt email (for testing purposes)
app.post('/test-donation-email', express.json(), async (req, res) => {
    console.log('=== MANUAL EMAIL TEST ENDPOINT ===');
    
    try {
        const { email, fullLegalName, amount } = req.body;
        
        // Use provided data or defaults for testing
        const testData = {
            email: email || 'test@example.com',
            fullLegalName: fullLegalName || 'Test Donor',
            amount: amount || 25.00,
            sessionId: 'test_session_' + Date.now(),
            paymentIntentId: 'pi_test_' + Date.now()
        };
        
        console.log('Testing email with data:', testData);
        
        // Call the donation receipt function
        await sendDonationReceipt(testData);
        
        res.json({ 
            success: true, 
            message: 'Test email sent successfully',
            testData: testData
        });
        
    } catch (error) {
        console.error('Error in test email endpoint:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error sending test email',
            error: error.message
        });
    }
});

// Test endpoint to simulate a webhook call (for testing purposes)
app.post('/test-webhook', express.json(), async (req, res) => {
    console.log('=== WEBHOOK TEST ENDPOINT ===');
    
    try {
        // Simulate a payment_intent.succeeded event
        const mockPaymentIntent = {
            id: 'pi_test_' + Date.now(),
            amount: 2500, // $25.00 in cents
            customer: 'cus_test_' + Date.now()
        };
        
        console.log('Testing webhook with mock payment intent:', mockPaymentIntent);
        
        // Call the payment success handler
        await handlePaymentSuccess(mockPaymentIntent);
        
        res.json({ 
            success: true, 
            message: 'Webhook test completed',
            paymentIntent: mockPaymentIntent
        });
        
    } catch (error) {
        console.error('Error in webhook test endpoint:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error testing webhook',
            error: error.message
        });
    }
});

// Stripe checkout endpoints for donations
app.post('/create-checkout-session', async (req, res) => {
    try {
        const { amount } = req.body;
        
        // Validate amount (convert to cents for Stripe)
        const amountInCents = amount ? Math.round(amount * 100) : 100; // Default to $0.00

        const session = await stripe.checkout.sessions.create({
            ui_mode: 'embedded', // This is for embedded checkout
            submit_type: 'donate',
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Donation to Mays Landing Fire Company',
                            description: 'Support your local fire company',
                        },
                        unit_amount: amountInCents,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            // For embedded checkout, we use return_url for what happens AFTER the embedded flow completes
            return_url: `${req.protocol}://${req.get('host')}/donation`,
            // Custom text for the checkout (this is supported)
            custom_text: {
                submit: {
                    message: 'A receipt will be emailed to you after your donation is processed.'
                }
            },
            // Collect customer information
            customer_creation: 'always',
            billing_address_collection: 'required',
            custom_fields: [
                {
                    key: 'full_legal_name',
                    label: {
                        type: 'custom',
                        custom: 'Full Legal Name'
                    },
                    type: 'text',
                    text: {
                        minimum_length: 2,
                        maximum_length: 100
                    }
                }
            ]
        });

        res.json({ 
            clientSecret: session.client_secret,
            sessionId: session.id
        });
        
    } catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/session-status', async (req, res) => {
    try {
        const session = await stripe.checkout.sessions.retrieve(req.query.session_id, {
            expand: ['customer']
        });

        console.log('Retrieved session:', {
            status: session.status,
            customer_email: session.customer_details?.email,
            custom_fields: session.custom_fields
        });

        // Extract custom fields data
        const customFields = {};
        if (session.custom_fields && session.custom_fields.length > 0) {
            session.custom_fields.forEach(field => {
                console.log('Processing custom field:', field);
                if (field.key === 'full_legal_name') {
                    customFields.full_legal_name = field.text?.value || null;
                }
                if (field.key === 'amount_total') {
                    customFields.amount_total = field.text?.value || null;
                }
            });
        }

        const responseData = {
            status: session.status,
            customer_email: session.customer_details?.email || null,
            full_legal_name: customFields.full_legal_name || null,
            billing_address: session.customer_details?.address || null,
            customer_name: session.customer_details?.name || null
        };

        // When status is 'complete', send the receipt email
        if (session.status === 'complete') {
            await sendDonationReceipt({
                email: responseData.customer_email,
                fullLegalName: responseData.full_legal_name,
                billingAddress: responseData.billing_address,
                amount: session.amount_total / 100, // Convert from cents
                sessionId: session.id
            });
        }

        console.log('Sending response:', responseData);
        res.json(responseData);
        
    } catch (error) {
        console.error('Error retrieving session status:', error);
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

// API endpoint to fetch homepage carousel items
app.get('/api/homepage-carousel', async (req, res) => {
    try {
        const result = await client.query(
            'SELECT id, image_url, alt_text, description FROM homepage_carousel WHERE is_active = TRUE ORDER BY id ASC'
        );
        res.json({ success: true, items: result.rows });
    } catch (error) {
        console.error('Error fetching homepage carousel:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch carousel items' });
    }
});

// POST endpoint to upload a new homepage carousel image

function getCarouselImageUpload() {
    const uploadDir = path.join(__dirname, '../images/carousel');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, uniqueSuffix + '-' + file.originalname.replace(/\s+/g, '_'));
        }
    });
    return multer({ storage: storage });
}

// Multer storage for chief image uploads
function getChiefImageUpload() {
    const uploadDir = path.join(__dirname, '../images/chief');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, uniqueSuffix + '-' + file.originalname.replace(/\s+/g, '_'));
        }
    });
    return multer({ storage: storage });
}

const chiefUpload = getChiefImageUpload();

// Multer storage for apparatus image uploads
function getApparatusImageUpload() {
    const uploadDir = path.join(__dirname, '../images/trucks');
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, uniqueSuffix + '-' + file.originalname.replace(/\s+/g, '_'));
        }
    });
    return multer({ storage: storage });
}

const apparatusUpload = getApparatusImageUpload();

app.post('/api/homepage-carousel', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image file uploaded' });
        }
        const imageUrl = `/images/carousel/${req.file.filename}`;
        const altText = req.body.alt_text || '';
        const description = req.body.description || '';
        await client.query(
            'INSERT INTO homepage_carousel (image_url, alt_text, description, is_active) VALUES ($1, $2, $3, TRUE)',
            [imageUrl, altText, description]
        );
        res.json({ success: true, message: 'Image uploaded and added to carousel', image_url: imageUrl });
    } catch (error) {
        console.error('Error uploading carousel image:', error);
        res.status(500).json({ success: false, message: 'Failed to upload image' });
    }
});

// PUT endpoint to update alt text and description for a carousel image
app.put('/api/homepage-carousel/:id', async (req, res) => {
    try {
        const imageId = parseInt(req.params.id);
        const { alt_text, description } = req.body;
        if (isNaN(imageId)) {
            return res.status(400).json({ success: false, message: 'Invalid image ID' });
        }
        const result = await client.query(
            'UPDATE homepage_carousel SET alt_text = $2, description = $3, updated_at = NOW() WHERE id = $1 RETURNING id',
            [imageId, alt_text || '', description || '']
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        res.json({ success: true, message: 'Image metadata updated' });
    } catch (error) {
        console.error('Error updating carousel image:', error);
        res.status(500).json({ success: false, message: 'Failed to update image' });
    }
});

// DELETE endpoint to remove a carousel image
app.delete('/api/homepage-carousel/:id', async (req, res) => {
    try {
        const imageId = parseInt(req.params.id);
        if (isNaN(imageId)) {
            return res.status(400).json({ success: false, message: 'Invalid image ID' });
        }
        // Optionally, fetch image URL to delete file from disk (not required for DB only)
        const result = await client.query('DELETE FROM homepage_carousel WHERE id = $1 RETURNING id', [imageId]);
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        res.json({ success: true, message: 'Image deleted successfully' });
    } catch (error) {
        console.error('Error deleting carousel image:', error);
        res.status(500).json({ success: false, message: 'Failed to delete image' });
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

// GET chief info (single row expected)
// Public GET endpoint for chief info (so public site can display chief data)
app.get('/api/chief-info', async (req, res) => {
    try {
        const result = await client.query('SELECT image_url, alt_text, name, bio, quote FROM chief_info LIMIT 1');
        if (result.rows.length === 0) {
            return res.json({ success: true, chief: null });
        }
        res.json({ success: true, chief: result.rows[0] });
    } catch (error) {
        console.error('Error fetching chief info:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch chief info' });
    }
});

// GET apparatus names (simple list of names from apparatus table)
// Public endpoint returning { success: true, names: [...] }
app.get('/api/apparatus/names', async (req, res) => {
    try {
        const query = `SELECT name FROM apparatus ORDER BY name`;
        const result = await client.query(query);
        const names = result.rows.map(r => r.name).filter(Boolean);
        res.json({ success: true, names });
    } catch (error) {
        console.error('Error fetching apparatus names:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/apparatus/details?:name', async (req, res) => {
    try {
        const apparatusName = req.query.name;
        const query = `SELECT id, main_image, alt_text, name, description FROM apparatus WHERE name = $1`;
        const result = await client.query(query, [apparatusName]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Apparatus not found' });
        }
        res.json({ success: true, apparatus: result.rows[0] });
    } catch (error) {
        console.error('Error fetching apparatus details:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/apparatus/gallery/:id', async (req, res) => {
    try {
        const apparatusId = parseInt(req.params.id);
        const query = `SELECT image_url, alt_text FROM apparatus_gallery WHERE apparatus_id = $1 ORDER BY image_url DESC`;
        const result = await client.query(query, [apparatusId]);
        res.json({ success: true, gallery: result.rows });
    } catch (error) {
        console.error('Error fetching apparatus gallery:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/apparatus_gallery', async (req, res) => {
    try {
        const query = `SELECT id, apparatus_id, image_url, alt_text FROM apparatus_gallery ORDER BY apparatus_id, id`;
        const result = await client.query(query);
        res.json({ success: true, gallery: result.rows });
    } catch (error) {
        console.error('Error fetching apparatus gallery:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.put('/api/apparatus/:id', requireAuth, apparatusUpload.fields([
    { name: 'main_image', maxCount: 1 },
    { name: 'gallery_file_new', maxCount: 10 }
]), async (req, res) => {
    const apparatusId = parseInt(req.params.id);

    try {

        // Process main apparatus details
        let mainImageUrl = null;
        if (req.files && req.files['main_image']) {
            mainImageUrl = '/images/trucks/' + req.files['main_image'][0].filename;
        }

        const description = req.body.description || '';
        const mainImageAlt = req.body.main_image_alt || '';
        const name = req.body.name || '';

        // Update main apparatus details
        const updateFields = [];
        const updateValues = [];
        let valueIndex = 1;

        if (description) {
            updateFields.push(`description = $${valueIndex++}`);
            updateValues.push(description);
        }
        if (mainImageAlt) {
            updateFields.push(`alt_text = $${valueIndex++}`);
            updateValues.push(mainImageAlt);
        }
        if (mainImageUrl) {
            updateFields.push(`main_image = $${valueIndex++}`);
            updateValues.push(mainImageUrl);
        }
        if (name) {
            updateFields.push(`name = $${valueIndex++}`);
            updateValues.push(name);
        }

        if (updateFields.length > 0) {
            updateValues.push(apparatusId);
            await client.query(
                `UPDATE apparatus SET ${updateFields.join(', ')} WHERE id = $${valueIndex}`,
                updateValues
            );
        }

        // Process gallery images
        // Handle existing gallery item updates (alt text changes)
        for (const key in req.body) {
            if (key.startsWith('gallery_alt_')) {
                const galleryId = key.replace('gallery_alt_', '');
                const altText = req.body[key];
                
                // Skip if galleryId is not a valid number
                const parsedGalleryId = parseInt(galleryId);
                if (isNaN(parsedGalleryId)) continue;
                
                // Check if there's also a new file for this gallery item
                const fileKey = `gallery_file_${galleryId}`;
                if (req.files && req.files[fileKey]) {
                    const galleryImageUrl = '/images/trucks/' + req.files[fileKey][0].filename;
                    await client.query(
                        'UPDATE apparatus_gallery SET image_url = $1, alt_text = $2 WHERE id = $3 AND apparatus_id = $4',
                        [galleryImageUrl, altText, parsedGalleryId, apparatusId]
                    );
                } else {
                    // Just update alt text
                    await client.query(
                        'UPDATE apparatus_gallery SET alt_text = $1 WHERE id = $2 AND apparatus_id = $3',
                        [altText, parsedGalleryId, apparatusId]
                    );
                }
            }
        }

        // Handle new gallery images
        if (req.files && req.files['gallery_file_new']) {
            for (let i = 0; i < req.files['gallery_file_new'].length; i++) {
                const file = req.files['gallery_file_new'][i];
                const galleryImageUrl = '/images/trucks/' + file.filename;
                const altText = req.body[`gallery_alt_new_${i}`] || '';
                
                await client.query(
                    'INSERT INTO apparatus_gallery (apparatus_id, image_url, alt_text) VALUES ($1, $2, $3)',
                    [apparatusId, galleryImageUrl, altText]
                );
            }
        }

        // Fetch updated apparatus details
        const result = await client.query(
            'SELECT * FROM apparatus WHERE id = $1',
            [apparatusId]
        );

        res.json({ success: true, message: 'Apparatus details updated', apparatus: result.rows[0] });
    } catch (error) {
        console.error('Error updating apparatus details:', error);
        res.status(500).json({ success: false, message: 'Failed to update apparatus details', error: error.message });
    }
});



// PUT update chief info (allows optional image upload)
app.put('/api/chief-info', requireAuth, chiefUpload.single('image'), async (req, res) => {
    try {
        const { alt_text, name, bio, quote } = req.body;

        if (!alt_text || !name || !bio || !quote) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Determine image URL: use uploaded file if present, otherwise keep existing one
        let imageUrl = null;
        if (req.file) {
            imageUrl = `/images/chief/${req.file.filename}`;
        } else {
            // fetch existing image_url if present
            const cur = await client.query('SELECT image_url FROM chief_info LIMIT 1');
            if (cur.rows.length > 0) {
                imageUrl = cur.rows[0].image_url;
            }
        }

        // Replace existing row by deleting all and inserting new single row
        await client.query('BEGIN');
        await client.query('DELETE FROM chief_info');
        const insertQuery = 'INSERT INTO chief_info (image_url, alt_text, name, bio, quote) VALUES ($1, $2, $3, $4, $5) RETURNING image_url, alt_text, name, bio, quote';
        const values = [imageUrl, alt_text || '', name || '', bio || '', quote || ''];
        const result = await client.query(insertQuery, values);
        await client.query('COMMIT');

        res.json({ success: true, chief: result.rows[0] });
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('Error updating chief info:', error);
        res.status(500).json({ success: false, message: 'Failed to update chief info' });
    }
});