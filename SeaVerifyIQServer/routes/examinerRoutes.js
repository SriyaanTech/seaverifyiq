const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getExaminerAssignedCandidatesList, getExaminerDashboardSummary, submitOralAssessmentResult, getExamContextForLetter, issueOfficialCompletionLetter } = require('../controllers/examinerController');

// Configure local disk engine layouts for recording sessions
const recordingStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/recordings/'); // Ensure this folder path exists on your server disk space
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'exam-session-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadVideo = multer({ 
  storage: recordingStorage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB max limit bounds check
});

router.get('/roster/:examinerName', getExaminerAssignedCandidatesList);
router.get('/dashboard-summary/:examinerName', getExaminerDashboardSummary);
router.put('/submit-result', uploadVideo.single('recordingFile'), submitOralAssessmentResult);
router.get('/letter-context/:examId', getExamContextForLetter);
router.post('/issue-letter', issueOfficialCompletionLetter);

module.exports = router;