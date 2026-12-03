const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { sendDocumentReviewSummary, fetchPendingDocs, verifyDocument, getAdminDocReviewProfile, getAdminCandidatesList, viewDocumentFile, allocateExaminerToSlot, getAdminExamScheduleList, updateExamAllotmentDetails, getActiveExaminersList, getAdminRecordingsList, getAdminIssuedLettersList, downloadOfficialCertificatePDF, approveAndNotifyAuthority, getAdminDashboardMetrics, getAdminRecentActivities } = require('../controllers/adminController');

router.get('/payments-ledger', async (req, res) => {
  try {
    const ledgerQuery = `
      SELECT 
        p.id,
        p.payment_id,
        p.amount,
        p.status,
        p.created_at,
        IFNULL(u.full_name, 'Guest Seafarer') AS full_name,
        IFNULL(u.email, 'No Email Logged') AS email
      FROM payments p
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `;

    const [rows] = await pool.query(ledgerQuery);
    console.log(`✅ [Admin Ledger Fetch]: Retrieved ${rows.length} payment records for internal clearing review.`);
    return res.status(200).json({ success: true, payments: rows });
  } catch (err) {
    console.error('Error fetching internal clearing ledger logs for admin:', err);
    return res.status(500).json({ success: false, error: 'Failed retrieving payments ledger logs.' });
  }
});
router.get('/pending-docs', fetchPendingDocs);
router.put('/verify-doc', verifyDocument);
router.get('/review-context/:userId', getAdminDocReviewProfile);
router.get('/candidates-list', getAdminCandidatesList);
router.get('/view-doc/:assetId', viewDocumentFile);
router.put('/allocate-examiner', allocateExaminerToSlot);
router.get('/exam-schedules', getAdminExamScheduleList);
router.put('/update-allotment', updateExamAllotmentDetails);
router.get('/examiners', getActiveExaminersList);
router.get('/recordings-list', getAdminRecordingsList);
router.get('/issued-letters-list', getAdminIssuedLettersList);
router.get('/download-certificate/:letterId', downloadOfficialCertificatePDF);
router.post('/approve-and-notify-authority', approveAndNotifyAuthority)
router.get('/dashboard-metrics',getAdminDashboardMetrics);
router.get('/recent-activities',getAdminRecentActivities);
router.post('/send-review-summary',sendDocumentReviewSummary);

module.exports = router;