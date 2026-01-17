const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  name: { type: String, required: true },
  author: { type: String, required: true },
  status: { type: String, enum: ['available', 'borrowed'], default: 'available' },
  coverImage: { type: String }, // Path to uploaded image
});

module.exports = mongoose.model('Book', bookSchema);