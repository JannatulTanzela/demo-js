const validator = require('validator');

const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required' });
  }

  if (username.length < 3 || username.length > 30) {
    return res.status(400).json({ message: 'Username must be 3–30 characters' });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }

  next();
};

const validateBook = (req, res, next) => {
  const { name, author } = req.body;
  if (!name || !author) {
    return res.status(400).json({ message: 'Name and author required' });
  }
  next();
};


module.exports = { validateRegister, validateBook };