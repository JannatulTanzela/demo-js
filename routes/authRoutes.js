const express = require('express');
const { register, login, profile, deleteUser } = require('../controllers/authController');
const { validateRegister } = require('../middleware/validate');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/login', login);
router.get('/profile', protect, profile);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;