const express = require('express');
const app = express();
const cors = require('cors');
const bodyParser = require('body-parser');

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('../browser'));
app.use('/images', express.static('../images'));
app.use('/scripts', express.static('.'));

const apiRouter = require('./api');
app.use('/api', apiRouter);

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
  console.log(`Server is running on port ${PORT}`);
});