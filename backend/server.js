const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./db');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sales', require('./routes/sales'));
app.use('/api/settings', require('./routes/settings'));

// Simple base route to check API status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    databaseMode: db.isMock() ? 'Local JSON Fallback' : 'MongoDB Connected',
    time: new Date().toISOString()
  });
});

// Port configuration
const PORT = process.env.PORT || 5000;

// Connect to database and start Express server
db.connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(`Petrol Pump Admin API Server started on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Database Mode: ${db.isMock() ? 'JSON File System' : 'Mongoose / MongoDB'}`);
      console.log(`==================================================`);
    });
  })
  .catch((err) => {
    console.error('Fatal error starting application server:', err);
    process.exit(1);
  });
