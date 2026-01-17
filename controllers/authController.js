const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Register
const register = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // 1. Check if user already exists (by email or username)
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(409).json({ 
        message: 'Username or email already in use' 
      });
    }

    // 2. Create new user (password will be hashed automatically by pre-save hook)
    const user = new User({
      username,
      email,
      password,           // plain text → will be hashed in model pre-save
      role: role || 'user' // default to 'user' if not provided
    });

    await user.save();

    //  auto-login after register (many apps do this)
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // 3. Return success (201 Created)
    res.status(201).json({
      message: 'User registered successfully',
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'Server error during registration',
      error: error.message 
    });
  }
};

// Login
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Profile (protected)
const profile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { register, login, profile, deleteUser };