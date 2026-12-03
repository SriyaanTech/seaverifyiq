const express = require('express');
const router = express.Router();
const {
  getSystemStatsSummary,
  getActiveEndorsementRanks,
  addNewEndorsementRank,
  publishMockTestQuestion,
  createSystemUser
} = require('../controllers/superadminController');

// System Operational Statistics Summary Link
router.get('/system-stats', getSystemStatsSummary);

// Capacity Endorsement Rank Mapping Paths 
router.get('/get-ranks', getActiveEndorsementRanks);
router.post('/add-rank', addNewEndorsementRank);

// Question Repository Publishing Path
router.post('/add-question', publishMockTestQuestion);

// Create User
router.post('/create-user', createSystemUser);

module.exports = router;