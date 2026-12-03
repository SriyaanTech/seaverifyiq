const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const pool = require('../config/db');

const { createCheckoutSession } = require('../controllers/paymentController');

const { 
  checkPaymentClearance,
  fetchApplicationProfile, 
  getDashboardMetrics, 
  saveApplicationWithPayment,
  bookOralAssessmentSlot,
  getIssuedLetterForSeafarer, 
  getSeafarerDocumentsStatusList,
  reuploadRejectedSeafarerAsset,
  getCandidateMockTest,
  submitCandidateMockResult,
  getSeafarerProfile,
  updateSeafarerProfile,
  submitPaidApplication,
  getMockResults
} = require('../controllers/seafarerController');

// 1. Core upload storage destination configurations
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Routes standard documents to uploads root
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.fieldname}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage: storage });

// 2. Dedicated re-upload sub-storage directory parameters matching your controller rules
const reuploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `reupload-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const uploadDocReplacement = multer({ storage: reuploadStorage });

// Multi-part form handler initialization fields block

const mixedApplicationUploads = upload.fields([
  { name: 'passport_doc', maxCount: 1 },
  { name: 'medical_fit', maxCount: 1 },
  { name: 'discharge_book_scan', maxCount: 1 },
  { name: 'testimonials_pack', maxCount: 1 },
  { name: 'stcw_efa', maxCount: 1 },
  { name: 'stcw_pssr', maxCount: 1 },
  { name: 'stcw_fpff', maxCount: 1 },
  { name: 'stcw_pst', maxCount: 1 },

  { name: 'add_course_doc', maxCount: 1 },
  { name: 'tank_chem_gas', maxCount: 1 },

  { name: 'prior_coc_files', maxCount: 20 }
]);

// CLEANED APPLICATION ROUTES
router.get('/check-payment-clearance/:userId', checkPaymentClearance);
router.post('/save-application', mixedApplicationUploads, saveApplicationWithPayment);
router.get('/profile-summary/:userId', fetchApplicationProfile);
router.get('/dashboard-summary/:userId', getDashboardMetrics);
router.post('/book-slot', bookOralAssessmentSlot);
router.get('/my-issued-letter/:userId', getIssuedLetterForSeafarer);
router.get('/documents-status/:userId', getSeafarerDocumentsStatusList);

// FIX: Replaced undefined uploadDoc with uploadDocReplacement
router.put('/reupload-asset', uploadDocReplacement.single('documentFile'), reuploadRejectedSeafarerAsset);
router.get('/mock-exam-paper/:userId', getCandidateMockTest);
router.post('/mock-exam-submit', submitCandidateMockResult);
router.get('/get-available-ranks', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT rank_id, rank_text FROM rank_mappings ORDER BY rank_id ASC');
    return res.status(200).json({ success: true, ranks: rows });
  } catch (err) {
    console.error('Error fetching seafarer rank selector lists:', err);
    return res.status(500).json({ success: false, error: 'Failed retrieving eligibility rank arrays.' });
  }
});
router.get('/profile/:userId', getSeafarerProfile);
router.put('/profile/update', updateSeafarerProfile);
router.post('/submit-paid-application', mixedApplicationUploads, submitPaidApplication);
router.get('/mock-results/:userId', getMockResults);

// Payment
router.post('/initialize-checkout-session', mixedApplicationUploads, createCheckoutSession);


module.exports = router;