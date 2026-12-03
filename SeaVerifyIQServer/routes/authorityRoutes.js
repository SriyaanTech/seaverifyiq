const express = require('express');
const router = express.Router();
const { 
  getPendingVettingQueue, 
  getCandidateCompleteVettingDetails,
  finalizeIssuance,
  getAuthorityIssuedLettersList,
  downloadAuthorityCertificate
} = require('../controllers/authorityController');

// Define operational endpoint mappings mapping paths
router.get('/pending-queue', getPendingVettingQueue);
router.get('/candidate-details/:candidateId', getCandidateCompleteVettingDetails);
router.post('/finalize-issuance', finalizeIssuance)
router.get('/issued-letters-list', getAuthorityIssuedLettersList);
router.get('/download-certificate/:letterId', downloadAuthorityCertificate);

module.exports = router;