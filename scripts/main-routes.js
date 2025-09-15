const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

// Function to create router with authentication middleware
function createRouter(requireAuth) {
    const router = express.Router();

    // Route to serve main.html
    router.get('/', async (req, res) => {
        try {
            const mainHtmlPath = path.join(__dirname, '../browser/main.html');
            
            // Check if file exists
            if (fs.existsSync(mainHtmlPath)) {
                res.sendFile(mainHtmlPath);
            } else {
                res.status(404).send('main.html not found');
            }
        } catch (error) {
            console.error('Error serving main.html:', error);
            res.status(500).send('Server error');
        }
    });

    // Route to serve about.html
    router.get('/about', async (req, res) => {
        try {
            const aboutHtmlPath = path.join(__dirname, '../browser/about.html');

            // Check if file exists
            if (fs.existsSync(aboutHtmlPath)) {
                res.sendFile(aboutHtmlPath);
            } else {
                res.status(404).send('about.html not found');
            }
        } catch (error) {
            console.error('Error serving about.html:', error);
            res.status(500).send('Server error');
        }
    });

    // Route to serve events.html
    router.get('/events', async (req, res) => {
        try {
            const eventsHtmlPath = path.join(__dirname, '../browser/events.html');

            if (fs.existsSync(eventsHtmlPath)) {
                res.sendFile(eventsHtmlPath);
            } else {
                res.status(404).send('events.html not found');
            }
        } catch (error) {
            console.error('Error serving events.html:', error);
            res.status(500).send('Server error');
        }
    });

    // Route to serve join.html
    router.get('/join', async (req, res) => {
        try {
            const joinHtmlPath = path.join(__dirname, '../browser/join.html');

            if (fs.existsSync(joinHtmlPath)) {
                res.sendFile(joinHtmlPath);
            } else {
                res.status(404).send('join.html not found');
            }
        } catch (error) {
            console.error('Error serving join.html:', error);
            res.status(500).send('Server error');
        }
    });

    // Route to serve hall-rental.html
    router.get('/hall-rental', async (req, res) => {
        try {
            const hallRentalHtmlPath = path.join(__dirname, '../browser/hall-rental.html');

            if (fs.existsSync(hallRentalHtmlPath)) {
                res.sendFile(hallRentalHtmlPath);
            } else {
                res.status(404).send('hall-rental.html not found');
            }
        } catch (error) {
            console.error('Error serving hall-rental.html:', error);
            res.status(500).send('Server error');
        }
    });

        // Route to serve education.html
    router.get('/education', async (req, res) => {
        try {
            const educationHtmlPath = path.join(__dirname, '../browser/education.html');

            if (fs.existsSync(educationHtmlPath)) {
                res.sendFile(educationHtmlPath);
            } else {
                res.status(404).send('education.html not found');
            }
        } catch (error) {
            console.error('Error serving education.html:', error);
            res.status(500).send('Server error');
        }
    });

    // Route to serve donate.html
    router.get('/donation', async (req, res) => {
        try {
            const donateHtmlPath = path.join(__dirname, '../browser/donate.html');

            if (fs.existsSync(donateHtmlPath)) {
                res.sendFile(donateHtmlPath);
            } else {
                res.status(404).send('donate.html not found');
            }
        } catch (error) {
            console.error('Error serving donate.html:', error);
            res.status(500).send('Server error');
        }
    });

    router.get('/admin/login', async (req, res) => {
        try {
            // If user is already authenticated, redirect to dashboard
            if (req.session && req.session.authenticated) {
                return res.redirect('/admin/dashboard');
            }
            
            const loginHtmlPath = path.join(__dirname, '../browser/admin/login.html');

            if (fs.existsSync(loginHtmlPath)) {
                res.sendFile(loginHtmlPath);
            } else {
                res.status(404).send('admin login.html not found');
            }
        } catch (error) {
            console.error('Error serving admin login.html:', error);
            res.status(500).send('Server error');
        }
    });

    router.get('/admin/dashboard', async (req, res) => {
        try {
            const dashboardHtmlPath = path.join(__dirname, '../browser/admin/dashboard.html');

            if (fs.existsSync(dashboardHtmlPath)) {
                res.sendFile(dashboardHtmlPath);
            } else {
                res.status(404).send('admin dashboard.html not found');
            }
        } catch (error) {
            console.error('Error serving admin dashboard.html:', error);
            res.status(500).send('Server error');
        }
    });

    return router;
}

module.exports = createRouter;
