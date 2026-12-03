const pool = require('../config/db');

const AdminModel = {
  getPendingDocuments: async () => {
    // Joins the documents table with the users table to get the seafarer's name
    const [rows] = await pool.query(`
      SELECT d.id, d.user_id, d.document_type, d.file_path, d.status, d.uploaded_at, u.full_name, u.email 
      FROM documents d
      JOIN users u ON d.user_id = u.id
      WHERE d.status = 'Pending'
      ORDER BY d.uploaded_at ASC
    `);
    return rows;
  },

  updateDocumentStatus: async (docId, status) => {
    const [result] = await pool.query(
      'UPDATE documents SET status = ? WHERE id = ?',
      [status, docId]
    );
    return result.affectedRows > 0;
  }
};

module.exports = AdminModel;