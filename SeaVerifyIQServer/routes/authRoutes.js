const express = require('express');
const router = express.Router();

const {
  registerUser,
  verifyRegistrationOTP,
  loginUser
} = require('../controllers/authController');

router.post('/register', registerUser);

router.post('/verify-registration-otp', verifyRegistrationOTP);

router.post('/login', loginUser);

module.exports = router;