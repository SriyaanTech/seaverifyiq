const pool = require('../config/db');
const { oralExamResultPassedEmailTemplate, oralExamResultFailedEmailTemplate } = require('../utils/EmailTemplates');
const { dispatchSystemAlertEmail } = require('../utils/emailService');

const getExaminerAssignedCandidatesList = async (req, res) => {
  try {
    const { examinerName } = req.params;

    if (!examinerName) {
      return res.status(400).json({ success: false, error: 'Examiner query parameter context is missing.' });
    }

    const query = `
      SELECT 
        e.id as examId,
        u.id as candidateId,
        u.full_name as candidate,
        u.email,
        sp.cert_type as rank,
        sp.nationality as country,
        DATE_FORMAT(e.appointment_date, '%b %e, %Y') as dateLabel,
        e.appointment_time as timeLabel,
        COALESCE(e.meeting_link, '') as meetingLink,
        e.status
      FROM exams e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE e.examiner_name = ?
      ORDER BY e.appointment_date ASC, e.appointment_time ASC
    `;

    // FIX: Variables bound to positional ? placeholders MUST be enclosed inside an array []
    const [rows] = await pool.query(query, [examinerName]);

    const countryToCodeMap = {
      'India': 'IN', 'Philippines': 'PH', 'Russia': 'RU', 'Nigeria': 'NG', 'UK': 'GB', 'United Kingdom': 'GB', 'Belize': 'BZ'
    };

    const assignedRoster = rows.map(row => {
      let actionButtonLabel = 'View';
      let buttonStyleType = 'outline';

      if (row.status === 'Confirmed' && row.meetingLink) {
        actionButtonLabel = 'Join';
        buttonStyleType = 'primary';
      } else if (row.status === 'Passed' || row.status === 'Failed') {
        actionButtonLabel = 'Completed';
        buttonStyleType = 'disabled';
      }

      let badgeColor = '#f0a500'; 
      if (row.status === 'Confirmed') badgeColor = '#2d8cf0'; 
      if (row.status === 'Passed') badgeColor = '#27ae60'; 

      return {
        id: row.examId,
        name: row.candidate,
        email: row.email,
        rank: row.rank || 'Not Specified',
        country: row.country || 'N/A',
        code: countryToCodeMap[row.country] || '🌐',
        examDate: `${row.dateLabel} — ${row.timeLabel}`,
        meetingLink: row.meetingLink,
        status: row.status === 'Confirmed' ? 'Scheduled' : row.status,
        statusColor: badgeColor,
        button: actionButtonLabel,
        buttonType: buttonStyleType
      };
    });

    return res.status(200).json({ success: true, candidates: assignedRoster });
  } catch (err) {
    console.error('Error fetching examiner specific candidate lists:', err);
    return res.status(500).json({ success: false, error: 'Internal pipeline runtime failure loading candidate schedules.' });
  }
};

const getExaminerDashboardSummary = async (req, res) => {
  try {
    const { examinerName } = req.params;

    if (!examinerName) {
      return res.status(400).json({ success: false, error: 'Examiner context string is missing.' });
    }

    // 1. Fetch Today's scheduled exams list for this specific examiner
    const scheduleQuery = `
      SELECT 
        e.id as examId,
        u.full_name as candidate,
        sp.cert_type as rank,
        e.appointment_time as timeLabel,
        COALESCE(e.meeting_link, '') as meetingLink,
        e.status
      FROM exams e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE e.examiner_name = ? AND e.appointment_date = CURDATE()
      ORDER BY e.appointment_time ASC
    `;
    const [scheduleRows] = await pool.query(scheduleQuery, [examinerName]);

    // 2. Fetch Aggregated Metrics Scoreboard Counters
    // - Today's Total Scheduled Exams
    const [todayCountRows] = await pool.query(
      `SELECT COUNT(*) as count FROM exams WHERE examiner_name = ? AND appointment_date = CURDATE()`,
      [examinerName]
    );

    // - Pending Results (Exams scheduled in the past or confirmed today that haven't been Passed/Failed yet)
    const [pendingCountRows] = await pool.query(
      `SELECT COUNT(*) as count FROM exams 
       WHERE examiner_name = ? AND (appointment_date < CURDATE() OR (appointment_date = CURDATE() AND status = 'Confirmed')) 
       AND status NOT IN ('Passed', 'Failed')`,
      [examinerName]
    );

    // - Monthly Completed Count (Exams that are marked Passed or Failed within the current calendar month)
    const [monthlyCountRows] = await pool.query(
      `SELECT COUNT(*) as count FROM exams 
       WHERE examiner_name = ? AND status IN ('Passed', 'Failed') 
       AND MONTH(appointment_date) = MONTH(CURDATE()) AND YEAR(appointment_date) = YEAR(CURDATE())`,
      [examinerName]
    );

    // 3. Format structural schedule list maps cleanly for front-end badges
    const examsList = scheduleRows.map(row => {
      // Determine if a slot is functionally "Live" right now or just upcoming
      // For simplicity, if status is 'Confirmed' and it's scheduled today, we mark it as Live/Upcoming based on meeting link readiness
      let statusTag = 'Upcoming';
      if (row.status === 'Confirmed' && row.meetingLink) {
        statusTag = 'Live';
      } else if (row.status === 'Passed' || row.status === 'Failed') {
        statusTag = 'Completed';
      }

      return {
        initials: row.candidate ? row.candidate.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'JD',
        name: row.candidate,
        rank: row.rank || 'Not Specified',
        time: row.timeLabel,
        status: statusTag,
        meetingLink: row.meetingLink,
        color: statusTag === 'Live' ? '#2d8cf0' : '#f0a500'
      };
    });

    return res.status(200).json({
      success: true,
      metrics: {
        todaysExams: todayCountRows[0].count || 0,
        pendingResults: pendingCountRows[0].count || 0,
        certsToIssue: monthlyCountRows[0].count || 0, // Maps to successfully cleared profiles
        thisMonthCompleted: monthlyCountRows[0].count || 0
      },
      exams: examsList
    });

  } catch (err) {
    console.error('Error compiling examiner system dashboard metrics:', err);
    return res.status(500).json({ success: false, error: 'Database dashboard sync failure.' });
  }
};

const submitOralAssessmentResult = async (req, res) => {
  try {
    const { examId, status, remarks } = req.body;

    if (!examId || !status || !remarks) {
      return res.status(400).json({
        success: false,
        error: 'Required fields (examId, status, remarks) are missing.'
      });
    }

    if (!['Passed', 'Failed'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid grading status format token provided.'
      });
    }

    const videoRecordingPath = req.file ? req.file.path : null;

    if (!videoRecordingPath) {
      return res.status(400).json({
        success: false,
        error: 'Mandatory MP4 oral exam session video recording artifact is missing.'
      });
    }

    // FETCH CANDIDATE DETAILS
    const [candidateRows] = await pool.query(
      `
      SELECT 
        u.full_name,
        u.email
      FROM exams e
      JOIN users u ON e.user_id = u.id
      WHERE e.id = ?
      `,
      [examId]
    );

    if (candidateRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Candidate context not found.'
      });
    }

    const candidate = candidateRows[0];

    // UPDATE EXAM RESULT
    const query = `
      UPDATE exams 
      SET status = ?, examiner_remarks = ?, video_recording = ? 
      WHERE id = ?
    `;

    const [result] = await pool.query(query, [
      status,
      remarks,
      videoRecordingPath,
      examId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Target assessment ledger row index not found.'
      });
    }



    if (status === 'Passed') {

      // EMAIL TO SEAFARER
      await dispatchSystemAlertEmail(
        candidate.email,
        oralExamResultPassedEmailTemplate(candidate, remarks).subject,
        oralExamResultPassedEmailTemplate(candidate, remarks).html
      )

      // EMAIL TO ADMIN
      await dispatchSystemAlertEmail(
        process.env.ADMIN_EMAIL,
        `Candidate Passed Oral Examination - ${candidate.full_name}`,
        `
      <h2>Candidate Passed Oral Examination</h2>

      <p>
        The examiner has marked the candidate as <strong>PASSED</strong>.
      </p>

      <div style="background:#f1f5f9;padding:15px;border-radius:8px;margin-top:20px;">

        <p><strong>Candidate Name:</strong> ${candidate.full_name}</p>

        <p><strong>Candidate Email:</strong> ${candidate.email}</p>

        <p><strong>Result:</strong> Passed</p>

        <p><strong>Examiner Remarks:</strong></p>

        <p>${remarks}</p>

      </div>

      <p style="margin-top:20px;">
        Candidate is now eligible for final eligibility processing.
      </p>
    `
      );

    } else {
      // EMAIL TO SEAFARER
      await dispatchSystemAlertEmail(
        candidate.email,
        oralExamResultFailedEmailTemplate(candidate, remarks).subject,
        oralExamResultFailedEmailTemplate(candidate, remarks).html
      )

      // EMAIL TO ADMIN
      await dispatchSystemAlertEmail(
        process.env.ADMIN_EMAIL,
        `Candidate Failed Oral Examination - ${candidate.full_name}`,
        `
      <h2>Candidate Failed Oral Examination</h2>

      <p>
        The examiner has marked the candidate as <strong>FAILED</strong>.
      </p>

      <div style="background:#fef2f2;padding:15px;border-radius:8px;margin-top:20px;">

        <p><strong>Candidate Name:</strong> ${candidate.full_name}</p>

        <p><strong>Candidate Email:</strong> ${candidate.email}</p>

        <p><strong>Result:</strong> Failed</p>

        <p><strong>Examiner Remarks:</strong></p>

        <p>${remarks}</p>

      </div>

      <p style="margin-top:20px;">
        Candidate will need to re-book the oral assessment.
      </p>
    `
      );
    }

    return res.status(200).json({
      success: true,
      message: `Examination grading finalized as ${status} with email dispatch logs completed successfully.`
    });

  } catch (err) {
    console.error('Operational failure writing oral examination results:', err);

    return res.status(500).json({
      success: false,
      error: 'Database pipeline transaction system gate runtime failure.'
    });
  }
};

const getExamContextForLetter = async (req, res) => {
  try {
    const { examId } = req.params;

    const query = `
      SELECT 
        e.id as examId,
        e.user_id as userId,
        u.full_name as candidateName,
        sp.cert_type as rankPosition,
        CONCAT('IMMARBE/2026/', DATE_FORMAT(CURDATE(), '%m'), '/', e.id + 1000) as generatedRef
      FROM exams e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE e.id = ?
    `;

    const [rows] = await pool.query(query, [examId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Exam profile entry context not found.' });
    }

    return res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Error fetching context for letter:', err);
    return res.status(500).json({ success: false, error: 'Database error loading exam context.' });
  }
};

const issueOfficialCompletionLetter = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      examId,
      userId,
      candidateName,
      rankPosition,
      referenceNumber,
      issueDate,
      issuingAuthority,
      letterRemarks
    } = req.body;

    if (
      !examId ||
      !userId ||
      !candidateName ||
      !rankPosition ||
      !referenceNumber ||
      !issueDate ||
      !issuingAuthority
    ) {
      return res.status(400).json({
        success: false,
        error: 'All mandatory form attributes must be supplied.'
      });
    }

    // FETCH USER EMAIL
    const [userRows] = await connection.query(
      `
      SELECT email
      FROM users
      WHERE id = ?
      `,
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found.'
      });
    }

    const candidateEmail = userRows[0].email;

    await connection.beginTransaction();

    // INSERT LETTER RECORD
    const insertLetterQuery = `
      INSERT INTO issued_letters 
        (
          exam_id,
          user_id,
          candidate_name,
          rank_position,
          reference_number,
          issue_date,
          issuing_authority,
          letter_remarks
        )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await connection.query(insertLetterQuery, [
      examId,
      userId,
      candidateName,
      rankPosition,
      referenceNumber,
      issueDate,
      issuingAuthority,
      letterRemarks
    ]);

    // UPDATE EXAM STATUS
    const updateExamQuery = `
      UPDATE exams 
      SET status = 'Passed' 
      WHERE id = ?
    `;

    await connection.query(updateExamQuery, [examId]);

    await connection.commit();

    // EMAIL TO SEAFARER
    await dispatchSystemAlertEmail(
      candidateEmail,
      'Official Completion Letter Issued',
      `
        <h3>Completion Letter Issued Successfully</h3>

        <p>Dear <strong>${candidateName}</strong>,</p>

        <p>Your official completion letter has now been issued.</p>

        <p>
          <strong>Reference Number:</strong> ${referenceNumber}
        </p>

        <p>
          <strong>Rank / Position:</strong> ${rankPosition}
        </p>

        <p>
          <strong>Issuing Authority:</strong> ${issuingAuthority}
        </p>

        <p>
          <strong>Issue Date:</strong> ${issueDate}
        </p>

        <p>
          <strong>Remarks:</strong><br/>
          ${letterRemarks}
        </p>

        <p>Please log into the portal for further updates and downloadable records.</p>
      `
    );

    // EMAIL TO ADMIN
    await dispatchSystemAlertEmail(
      process.env.ADMIN_EMAIL,
      `Completion Letter Issued For ${candidateName}`,
      `
        <h3>Completion Letter Issued</h3>

        <p>
          <strong>Candidate:</strong> ${candidateName}
        </p>

        <p>
          <strong>Reference Number:</strong> ${referenceNumber}
        </p>

        <p>
          <strong>Rank:</strong> ${rankPosition}
        </p>

        <p>
          <strong>Issuing Authority:</strong> ${issuingAuthority}
        </p>
      `
    );

    return res.status(200).json({
      success: true,
      message: 'Official Completion Letter issued successfully with email dispatch notifications.'
    });

  } catch (err) {
    await connection.rollback();

    console.error('Failed to commit issued letter entry logic:', err);

    return res.status(500).json({
      success: false,
      error: 'Database transaction system gate failure.'
    });

  } finally {
    connection.release();
  }
};

module.exports = { getExaminerAssignedCandidatesList, getExaminerDashboardSummary, submitOralAssessmentResult, getExamContextForLetter, issueOfficialCompletionLetter };