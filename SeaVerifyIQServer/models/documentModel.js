const pool = require('../config/db');

const DocumentModel = {
  saveDocument: async (userId, documentType, filePath) => {
    const [result] = await pool.query(
      'INSERT INTO documents (user_id, document_type, file_path) VALUES (?, ?, ?)',
      [userId, documentType, filePath]
    );
    return result.insertId;
  },

  getUserDocuments: async (userId) => {
    const [rows] = await pool.query('SELECT * FROM documents WHERE user_id = ?', [userId]);
    return rows;
  }
};

module.exports = DocumentModel;