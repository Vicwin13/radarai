const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

// POST /api/auth/register - create account
router.post('/register', register);

// POST /api/auth/login - get JWT token
router.post('/login', login);

module.exports = router;