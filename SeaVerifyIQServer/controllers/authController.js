const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const pool = require('../config/db');
const { registerEmailTemplate, verificationSuccessEmailTemplate, otpVerificationEmailTemplate } = require('../utils/EmailTemplates');
const { dispatchSystemAlertEmail } = require('../utils/emailService');

/*
|--------------------------------------------------------------------------
| PUBLIC SEAFARER REGISTRATION WITH OTP
|--------------------------------------------------------------------------
*/

const registerUser = async (req, res) => {
  const { full_name, email, password } = req.body;

  try {

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required.'
      });
    }

    const existingUser = await UserModel.findByEmail(email);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists.'
      });
    }

    // Generate OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Remove old OTP requests
    await pool.query(
      'DELETE FROM email_verifications WHERE email = ?',
      [email]
    );

    // Save OTP request
    await pool.query(
      `
      INSERT INTO email_verifications
      (email, otp_code, full_name, password_hash, role, expires_at)
      VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))
      `,
      [
        email,
        otpCode,
        full_name,
        passwordHash,
        'seafarer'
      ]
    );

    // Send OTP Email
    await dispatchSystemAlertEmail(
      email,
      otpVerificationEmailTemplate(
        full_name,
        otpCode
      ).subject,

      otpVerificationEmailTemplate(
        full_name,
        otpCode
      ).html
    );


    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully to your email.'
    });

  } catch (err) {

    console.error('Registration Error:', err);

    return res.status(500).json({
      success: false,
      error: 'Server error during registration.'
    });
  }
};

// Verify OTP and Create User

const verifyRegistrationOTP = async (req, res) => {

  const { email, otp } = req.body;

  try {

    const [rows] = await pool.query(
      `
      SELECT *
      FROM email_verifications
      WHERE email = ?
      AND otp_code = ?
      AND verified = 0
      AND expires_at > NOW()
      `,
      [email, otp]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired OTP.'
      });
    }

    const verificationData = rows[0];

    // Create actual user
    const newUser = await UserModel.createUser(
      verificationData.full_name,
      verificationData.email,
      verificationData.password_hash,
      verificationData.role
    );

    // Mark verified
    await pool.query(
      `
      UPDATE email_verifications
      SET verified = 1
      WHERE id = ?
      `,
      [verificationData.id]
    );

    // Welcome Email
    await dispatchSystemAlertEmail(
      email,
      verificationSuccessEmailTemplate(verificationData.full_name).subject,
      verificationSuccessEmailTemplate(verificationData.full_name).html
    );

    // REGISTRATION SUCCESS EMAIL
    await dispatchSystemAlertEmail(
      email,
      registerEmailTemplate(
        verificationData.full_name
      ).subject,

      registerEmailTemplate(
        verificationData.full_name
      ).html
    );

    return res.status(201).json({
      success: true,
      message: 'Account verified successfully.'
    });

  } catch (err) {

    console.error('OTP Verification Error:', err);

    return res.status(500).json({
      success: false,
      error: 'Verification failed.'
    });
  }
};
/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

const loginUser = async (req, res) => {

  const { email, password } = req.body;

  try {

    const user = await UserModel.findByEmail(email);

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Email or Password'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Email or Password'
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {

    console.error('Login Error:', err);

    return res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
};

module.exports = {
  registerUser,
  verifyRegistrationOTP,
  loginUser
};