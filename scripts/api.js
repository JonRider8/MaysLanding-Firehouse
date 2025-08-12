const express = require('express');
const apiRouter = express.Router();

const mainRoutes = require('./main-routes');

// Mount main routes directly under /api
apiRouter.use('/', mainRoutes);

module.exports = apiRouter;