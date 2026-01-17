const Book = require('../models/Book');
const multer = require('multer');
const path = require('path');

// Multer setup for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage }).single('coverImage');

// Create book
const createBook = async (req, res) => {
  const { name, author } = req.body;
  try {
    const book = new Book({ name, author });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get all books
const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get book by ID
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update book by ID
const updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete all books
const deleteAllBooks = async (req, res) => {
  try {
    await Book.deleteMany();
    res.json({ message: 'All books deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete book by ID
const deleteBookById = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Search books by name (partial match)
const searchBooks = async (req, res) => {
  try {
    const { name } = req.query;

    let books;
    if (!name || name.trim() === '') {
      // No search term → return all (or you can return empty [])
      books = await Book.find().lean();
    } else {
      const regex = new RegExp(name.trim(), 'i');
      books = await Book.find({ name: regex }).lean();
    }

    res.status(200).json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during search' });
  }
};

// Upload file to book
const uploadCover = (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    try {
      const book = await Book.findByIdAndUpdate(
        req.params.id,
        { coverImage: req.file.path },
        { new: true }
      );
      if (!book) return res.status(404).json({ message: 'Book not found' });
      res.json(book);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  });
};

// Patch status
const updateStatus = async (req, res) => {
  const { status } = req.body;

  // Basic input validation
  if (!status) {
    return res.status(400).json({
      message: "Status field is required in request body"
    });
  }

  const validStatuses = ['available', 'borrowed'];
  if (!validStatuses.includes(status.toLowerCase())) {
    return res.status(400).json({
      message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
    });
  }

  try {
    // Find and update only the status field
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { status: status.toLowerCase() },   // normalize case
      { 
        new: true,                        // return updated document
        runValidators: true               // enforce schema rules
      }
    ).select('name author status coverImage'); // optional: limit fields returned

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.status(200).json({
      message: "Status updated successfully",
      book
    });

  } catch (error) {
    console.error("Status update error:", error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid book ID format" });
    }
    res.status(500).json({
      message: "Server error while updating status",
      error: error.message
    });
  }
};

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteAllBooks,
  deleteBookById,
  searchBooks,
  uploadCover,
  updateStatus,
};