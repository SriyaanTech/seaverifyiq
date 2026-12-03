const pool = require('../config/db');

const SeafarerModel = {
  // Upsert core profile records (inserts if new, updates if existing)
  upsertProfile: async (userId, data) => {
    const query = `
      INSERT INTO seafarer_profiles 
        (user_id, cert_type, goc_number, title, surname, first_names, dob, sex, place_of_birth, country_of_birth, nationality, return_address, home_address, smart_funding, sponsor_email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        cert_type=?, goc_number=?, title=?, surname=?, first_names=?, dob=?, sex=?, place_of_birth=?, country_of_birth=?, nationality=?, return_address=?, home_address=?, smart_funding=?, sponsor_email=?`;
    
    const values = [
      userId, data.certType, data.gocNumber, data.title, data.surname, data.firstNames, data.dob, data.sex, data.placeOfBirth, data.countryOfBirth, data.nationality, JSON.stringify(data.returnAddress), JSON.stringify(data.homeAddress), data.smartFunding, data.sponsorEmail
    ];

    // Duplicate values for the UPDATE segment
    const fullValues = [...values, data.certType, data.gocNumber, data.title, data.surname, data.firstNames, data.dob, data.sex, data.placeOfBirth, data.countryOfBirth, data.nationality, JSON.stringify(data.returnAddress), JSON.stringify(data.homeAddress), data.smartFunding, data.sponsorEmail];

    const [result] = await pool.query(query, fullValues);
    return result;
  },

  // Insert or update dynamic array items like CoCs/Seaman Books
  saveAsset: async (userId, assetType, docNum, issueDate, expiryDate, country, filePath) => {
    const query = `
      INSERT INTO seafarer_assets (user_id, asset_type, document_number, issue_date, expiry_date, country, file_path)
      VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await pool.query(query, [userId, assetType, docNum, issueDate, expiryDate, country, filePath]);
    return result.insertId;
  },

  // Wipe past service logs and overwrite with refreshed dynamic frontend table arrays
  syncSeaServiceLogs: async (userId, logsArray) => {
    // 1. Clear out old logs for this user first
    await pool.query('DELETE FROM sea_service_logs WHERE user_id = ?', [userId]);
    
    if (logsArray.length === 0) return true;

    // 2. Perform bulk insertion
    const query = `
      INSERT INTO sea_service_logs 
        (user_id, vessel_name, imo_number, vessel_type, gt, voyage_type, rank_held, from_date, to_date, months, days)
      VALUES ?`;
    
    const bulkValues = logsArray.map(log => [
      userId, log.vesselName, log.imoNumber, log.type, log.gt, log.voyage, log.rank, log.from || null, log.to || null, log.months || 0, log.days || 0
    ]);

    const [result] = await pool.query(query, [bulkValues]);
    return result;
  },

  // Pull individual profile parameters back to populate fields on mount
  getSeafarerFullProfile: async (userId) => {
    const [profile] = await pool.query('SELECT * FROM seafarer_profiles WHERE user_id = ?', [userId]);
    const [assets] = await pool.query('SELECT * FROM seafarer_assets WHERE user_id = ?', [userId]);
    const [logs] = await pool.query('SELECT * FROM sea_service_logs WHERE user_id = ?', [userId]);
    
    return {
      profile: profile[0] || null,
      assets: assets,
      logs: logs
    };
  }
};

module.exports = SeafarerModel;