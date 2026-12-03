const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const { dispatchSystemAlertEmail } = require('../utils/emailService');

// 1. GET: Fetch Live Infrastructure Overview Analytics Stats
const getSystemStatsSummary = async (req, res) => {
  try {
    const [qCount] = await pool.query('SELECT COUNT(*) as count FROM mock_test_questions');
    const [aCount] = await pool.query('SELECT COUNT(*) as count FROM candidate_mock_results');

    return res.status(200).json({
      success: true,
      stats: {
        totalQuestions: qCount[0]?.count || 0,
        testAttempts: aCount[0]?.count || 0
      }
    });
  } catch (err) {
    console.error('Database connection disruption compiling infrastructure stats:', err);

    return res.status(500).json({
      success: false,
      error: 'Database tracking summary compilation failure.'
    });
  }
};

// 2. GET: Retrieve All Active Endorsement Ranks Matrix Tiers
const getActiveEndorsementRanks = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT rank_id, rank_text FROM rank_mappings ORDER BY rank_id ASC'
    );

    return res.status(200).json({
      success: true,
      ranks: rows
    });

  } catch (err) {
    console.error('Error fetching registered rank mapping indices:', err);

    return res.status(500).json({
      success: false,
      error: 'Failed matching configuration registers.'
    });
  }
};

// 3. POST: Inject a New Customized Text Rank Capacity Configuration
const addNewEndorsementRank = async (req, res) => {
  try {
    const { rankText } = req.body;

    if (!rankText || !rankText.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Rank text parameter heading string cannot be empty.'
      });
    }

    // Auto-increment custom ID index value steps manually
    const [maxRow] = await pool.query(
      'SELECT COALESCE(MAX(rank_id), 0) as maxId FROM rank_mappings'
    );

    const targetNextId = maxRow[0].maxId + 1;

    await pool.query(
      'INSERT INTO rank_mappings (rank_id, rank_text) VALUES (?, ?)',
      [targetNextId, rankText.trim()]
    );

    return res.status(201).json({
      success: true,
      message: 'New maritime capacity qualification tier successfully indexed.'
    });

  } catch (err) {
    console.error('Error writing custom rank entry registry line:', err);

    return res.status(500).json({
      success: false,
      error: 'Internal system data injection mismatch.'
    });
  }
};

// 4. POST: Publish New Mock Validation MCQ Field Mapped on Specific Rank ID
const publishMockTestQuestion = async (req, res) => {
  try {
    const {
      rank_id,
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption
    } = req.body;

    if (
      !rank_id ||
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctOption
    ) {
      return res.status(400).json({
        success: false,
        error: 'All quiz metadata parameter blocks are mandatory fields.'
      });
    }

    const query = `
      INSERT INTO mock_test_questions
      (
        rank_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    await pool.query(query, [
      rank_id,
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption
    ]);

    return res.status(201).json({
      success: true,
      message: 'Mock question validated and active.'
    });

  } catch (err) {
    console.error('Critical operational failure logging question to test bank:', err);

    return res.status(500).json({
      success: false,
      error: 'Database pipeline transaction block failure.'
    });
  }
};

// 5. POST: Super Admin Creates Any System User
const createSystemUser = async (req, res) => {
  try {
    let { full_name, email, password, role } = req.body;

    // normalize inputs
    full_name = full_name?.trim();
    email = email?.trim().toLowerCase();
    role = role?.trim().toLowerCase();

    if (!full_name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: 'All fields required'
      });
    }

    const allowedRoles = [
      'admin',
      'examiner',
      'seafarer',
      'super_admin',
      'authority'
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role'
      });
    }

    // check duplicate
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'Email already exists'
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // insert user
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, is_verified)
       VALUES (?, ?, ?, ?, 1)`,
      [full_name, email, hashedPassword, role]
    );

    // email template (cleaner + safer)
    const emailHTML = `
      <div style="font-family: Arial; padding: 20px;">
        <h2>SeaVerifyIQ Account Created</h2>

        <p>Hello <b>${full_name}</b>,</p>

        <p>Your account has been created by Super Admin.</p>

        <div style="padding:15px;background:#f5f5f5;border-radius:8px;">
          <p><b>Role:</b> ${role}</p>
          <p><b>Email:</b> ${email}</p>
          <p><b>Password:</b> ${password}</p>
        </div>

        <p>Please login and change your password after first login.</p>
      </div>
    `;

    await dispatchSystemAlertEmail(
      email,
      `SeaVerifyIQ ${role.toUpperCase()} Account Created`,
      emailHTML
    );

    return res.status(201).json({
      success: true,
      message: `${role} created successfully`
    });

  } catch (err) {
    console.error('SuperAdmin error:', err);

    return res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
};

module.exports = {
  getSystemStatsSummary,
  getActiveEndorsementRanks,
  addNewEndorsementRank,
  publishMockTestQuestion,
  createSystemUser
};