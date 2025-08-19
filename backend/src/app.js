const express = require('express');
const app = express();
const cors = require('cors');

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cars', require('./routes/cars'));
app.use('/api/bookings', require('./routes/booking'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Rental Car API is running!' });
});

module.exports = app;
