const express = require('express');
const app = express();
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');

const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors());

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

// Email formatting functions for hall rental
function formatEmailContent(formData) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Hall Rental Request</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Contact Information</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Name:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.name || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Phone:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.phone || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.email || 'Not provided'}</td>
                    </tr>
                </table>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Rental Details</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Requested Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formatDate(formData.date) || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Rental Duration:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.time || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Tables & Chairs Needed:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.TableChairs === 'yes' ? 'Yes' : 'No'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Kitchen Usage:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.Kitchen === 'yes' ? 'Yes' : 'No'}</td>
                    </tr>
                </table>
                
                ${formData.comments ? `
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Additional Comments</h2>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A;">
                    ${formData.comments.replace(/\n/g, '<br>')}
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">Next Steps:</h3>
                    <p style="margin: 0;">Please review this request and contact the customer to confirm availability and arrange payment details.</p>
                    <p style="margin: 10px 0 0 0; font-weight: bold;">Response Time Goal: Within 12 hours</p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This email was generated automatically from the Hall Rental form on MaysLandingFire.org</p>
            </div>
        </div>
    `;
}

function formatConfirmationEmail(formData) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Thank You!</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <p>Dear ${formData.name},</p>
                
                <p>Thank you for your interest in renting Reliance Hall! We have received your rental request and will review it shortly.</p>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Your Request Summary:</h2>
                <ul style="list-style-type: none; padding: 0;">
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Requested Date:</strong> ${formatDate(formData.date)}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Duration:</strong> ${formData.time}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Tables & Chairs:</strong> ${formData.TableChairs === 'yes' ? 'Yes' : 'No'}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Kitchen Usage:</strong> ${formData.Kitchen === 'yes' ? 'Yes' : 'No'}</li>
                </ul>
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">What's Next?</h3>
                    <p style="margin: 0 0 10px 0;">• We will contact you within 48 hours to confirm availability</p>
                    <p style="margin: 0 0 10px 0;">• If available, we'll schedule a time to discuss details and arrange payment</p>
                    <p style="margin: 0 0 10px 0;">• A $200 refundable security deposit is required</p>
                </div>
                
                <div style="margin-top: 20px; text-align: center;">
                    <p><strong>Questions? Contact us:</strong></p>
                    <p>📧 <a href="mailto:Hall@MaysLandingFire.org">Hall@MaysLandingFire.org</a></p>
                    <p>📞 <a href="tel:640-201-8733">640-201-8733</a></p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>Mays Landing Fire Company - Serving our community since 1894</p>
            </div>
        </div>
    `;
}

function formatDate(dateString) {
    if (!dateString) return 'Not provided';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

process.on('SIGTERM', () => {
    process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Mays Landing Fire Company server is running on port ${PORT}`);
  console.log(`Website: http://localhost:${PORT}`);
  console.log(`Hall rental form submissions are now handled by this server`);
  console.log(`Nodemon is watching for file changes...`);
});