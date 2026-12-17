// Vercel serverless entry point.
// Vercel invokes this function for every request; the Express app handles routing.
// Local development and Render keep using `node src/server.js`.
const app = require('../src/app');

module.exports = app;
