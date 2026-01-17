require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const db = require('./config/db');

const app = express();
app.use(express.json());

// Connect to DB
db.connect();

//Serving the frontend as static
app.use(express.static('frontend'));

// Routes
app.use('/auth', authRoutes);
app.use('/api/books', bookRoutes);
// Catch-all route – serve index.html for any non-API path
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/frontend/index.html');
});


// Error handling middleware (global)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));