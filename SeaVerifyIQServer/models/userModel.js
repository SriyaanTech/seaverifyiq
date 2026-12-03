const pool = require('../config/db');

const UserModel = {
  findByEmail: async (email) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0]; 
  },

  createUser: async (fullName, email, passwordHash, role) => {
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [fullName, email, passwordHash, role]
    );
    
    return {
      id: result.insertId,
      full_name: fullName,
      email: email,
      role: role
    };
  }
};

module.exports = UserModel;