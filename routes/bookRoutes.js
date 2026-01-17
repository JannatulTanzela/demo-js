const express = require('express');
const {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteAllBooks,
  deleteBookById,
  searchBooks,
  uploadCover,
  updateStatus,
} = require('../controllers/bookController');
const { validateBook } = require('../middleware/validate');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, adminOnly, validateBook, createBook); // Create
router.get('/search', searchBooks); // Search by name
router.get('/:id', getBookById); // Get by ID
router.get('/', getAllBooks); // Get all
router.put('/:id', protect, adminOnly, updateBook); // Update by ID
router.patch('/:id/status', protect, adminOnly, updateStatus); // Patch status
router.delete('/', protect, adminOnly, deleteAllBooks); // Delete all
router.delete('/:id', protect, adminOnly, deleteBookById); // Delete by ID
router.post('/:id/upload', protect, adminOnly, uploadCover); // File upload


module.exports = router;