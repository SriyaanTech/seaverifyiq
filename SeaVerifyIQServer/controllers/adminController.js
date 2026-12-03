const pool = require('../config/db');
const AdminModel = require('../models/adminModel');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { documentReviewSummaryTemplate, documentApprovalEmailTemplate, documentRejectionEmailTemplate, oralExamAllotmentEmailTemplate, oralExamConformationEmailTemplate, authorityNotificationEmailTemplate, seafererNotificationEmailTemplate } = require('../utils/EmailTemplates');
const { dispatchSystemAlertEmail } = require('../utils/emailService');

const fetchPendingDocs = async (req, res) => {
  try {
    const docs = await AdminModel.getPendingDocuments();
    return res.status(200).json({ success: true, data: docs });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ success: false, error: 'Server error while fetching documents.' });
  }
};

const verifyDocument = async (req, res) => {
  try {
    const { assetId, status, adminNote } = req.body;

    if (!assetId || !status) {
      return res.status(400).json({
        success: false,
        error: 'Required parameters (assetId, status) are missing.'
      });
    }

    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status criteria token provided.'
      });
    }

    /**
     * FETCH DOCUMENT + USER DETAILS
     */
    const [assetRows] = await pool.query(
      `
      SELECT 
        sa.id,
        sa.asset_type,
        sa.document_number,
        sa.file_path,
        u.full_name,
        u.email
      FROM seafarer_assets sa
      JOIN users u ON sa.user_id = u.id
      WHERE sa.id = ?
      LIMIT 1
      `,
      [assetId]
    );

    if (assetRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Target document record not found.'
      });
    }

    const asset = assetRows[0];

    /**
     * UPDATE DOCUMENT STATUS
     */
    const updateAssetQuery = `
      UPDATE seafarer_assets 
      SET status = ?, admin_note = ? 
      WHERE id = ?
    `;

    const [result] = await pool.query(updateAssetQuery, [
      status,
      adminNote || null,
      assetId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Target document record not found.'
      });
    }

    // if (status === 'Approved') {
    //   await dispatchSystemAlertEmail(
    //     asset.email,
    //     documentApprovalEmailTemplate(asset.full_name).subject,
    //     documentApprovalEmailTemplate(asset.full_name).html
    //   );
    // }

  
    // if (status === 'Rejected') {
    //   await dispatchSystemAlertEmail(
    //     asset.email,
    //     documentRejectionEmailTemplate(asset.full_name, adminNote).subject,
    //     documentRejectionEmailTemplate(asset.full_name, adminNote).html
    //     );
    // }

    return res.status(200).json({
      success: true,
      message: `Document status recorded as ${status} successfully.`
    });

  } catch (err) {
    console.error('Error executing admin verification update:', err);

    return res.status(500).json({
      success: false,
      error: 'Internal server error updating document status.'
    });
  }
};

const sendDocumentReviewSummary = async (req, res) => {
  try {

    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID required.'
      });
    }

    const [documents] = await pool.query(
      `
      SELECT
        sa.asset_type,
        sa.status,
        sa.admin_note,
        u.full_name,
        u.email
      FROM seafarer_assets sa
      JOIN users u
        ON sa.user_id = u.id
      WHERE sa.user_id = ?
      `,
      [userId]
    );

    if (!documents.length) {
      return res.status(404).json({
        success: false,
        error: 'No documents found.'
      });
    }

    const user = documents[0];

    const emailTemplate =
      documentReviewSummaryTemplate(
        user.full_name,
        documents
      );

    await dispatchSystemAlertEmail(
      user.email,
      emailTemplate.subject,
      emailTemplate.html
    );

    return res.status(200).json({
      success: true,
      message: 'Summary email sent successfully.'
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      error: 'Failed to send summary email.'
    });
  }
};

const getAdminDocReviewProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('Fetching review context for user ID:', userId);

    if (!userId) {
      return res.status(400).json({ success: false, error: 'Target user ID missing from request parameters.' });
    }

    // 1. Get the base biographical profile data
    const [profileRows] = await pool.query(
      `SELECT u.full_name, u.email, sp.* FROM users u
       LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id 
       WHERE u.id = ? AND u.role = 'seafarer'`,
      [userId]
    );

    if (profileRows.length === 0) {
      return res.status(404).json({ success: false, error: 'Active candidate record parameters not found.' });
    }

    // 2. Get the accompanying sea service voyage rows
    const [logRows] = await pool.query(
      `SELECT * FROM sea_service_logs WHERE user_id = ? ORDER BY from_date DESC`,
      [userId]
    );

    // 3. Get the dynamic asset uploads checklist matrix
    const [assetRows] = await pool.query(
      `SELECT id, asset_type as type, document_number as docNum, 
              DATE_FORMAT(issue_date, '%Y-%m-%d') as issueDate, 
              DATE_FORMAT(expiry_date, '%Y-%m-%d') as expiryDate, 
              country, file_path as filePath, status, admin_note as note 
       FROM seafarer_assets 
       WHERE user_id = ? ORDER BY uploaded_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      data: {
        profile: profileRows[0],
        logs: logRows,
        assets: assetRows
      }
    });

  } catch (err) {
    console.error('Failed compiling document verification registry context framework:', err);
    return res.status(500).json({ success: false, error: 'Database query execution failure.' });
  }
};

const getAdminCandidatesList = async (req, res) => {
  try {
    const query = `
      SELECT 
        u.id, 
        u.full_name as name, 
        u.email,
        sp.cert_type as rank,
        sp.nationality as country,
        DATE_FORMAT(u.created_at, '%b %e') as regDate,
        
        -- Exact string matching targeting 'Approved'
        (SELECT COUNT(*) FROM seafarer_assets WHERE user_id = u.id) as totalDocs,
        (SELECT COUNT(*) FROM seafarer_assets WHERE user_id = u.id AND status = 'Approved') as verifiedDocs,
        (SELECT COUNT(*) FROM seafarer_assets WHERE user_id = u.id AND status = 'Pending') as pendingDocs,
        (SELECT COUNT(*) FROM seafarer_assets WHERE user_id = u.id AND status = 'Rejected') as rejectedDocs,

        -- Pull the most recent oral examination status
        COALESCE((SELECT status FROM exams WHERE user_id = u.id ORDER BY appointment_date DESC LIMIT 1), 'Not Scheduled') as exam

      FROM users u
      LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE u.role = 'seafarer'
      ORDER BY u.created_at DESC
    `;

    const [rows] = await pool.query(query);

    const countryToFlagMap = {
      'India': '🇮🇳', 'Philippines': '🇵🇭', 'Russia': '🇷🇺', 'Nigeria': '🇳🇬', 'UK': '🇬🇧', 'United Kingdom': '🇬🇧', 'Belize': '🇧🇿'
    };

    const candidates = rows.map(row => {
      const total = row.totalDocs || 0;
      const verified = row.verifiedDocs || 0; // This now holds the count of 'Approved' docs
      const pending = row.pendingDocs || 0;
      const rejected = row.rejectedDocs || 0;

      let profileStatus = 'Pending';
      if (total > 0 && verified === total) {
        profileStatus = 'Verified';
      } else if (rejected > 0) {
        profileStatus = 'Rejected';
      } else if (pending > 0) {
        profileStatus = 'Pending';
      }

      let docDisplayString = 'Not Submitted';
      if (total > 0) {
        if (verified === total) {
          docDisplayString = 'All Approved';
        } else if (pending > 0 && verified === 0) {
          docDisplayString = 'Under Review';
        } else {
          docDisplayString = `${verified}/${total} Approved`;
        }
      }

      return {
        id: row.id,
        name: row.name,
        email: row.email,
        rank: row.rank,
        country: row.country || 'N/A',
        flag: countryToFlagMap[row.country] || '🌐',
        regDate: row.regDate,
        profileStatus: profileStatus,
        docs: docDisplayString,
        exam: row.exam === 'Pending' ? 'Scheduled' : row.exam
      };
    });

    return res.status(200).json({ success: true, candidates });
  } catch (err) {
    console.error('Error fetching admin candidates list:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve active candidates roster.' });
  }
};

const viewDocumentFile = async (req, res) => {
  try {
    const { assetId } = req.params;

    if (!assetId) {
      return res.status(400).json({ success: false, error: 'Document lookup identifier missing.' });
    }

    // 1. Grab file path registry string details from the assets ledger
    const [rows] = await pool.query(
      `SELECT file_path, asset_type FROM seafarer_assets WHERE id = ?`,
      [assetId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Requested document registry entry not found.' });
    }

    const relativePath = rows[0].file_path; // e.g., 'uploads/1779178070912-passport_doc.png'
    
    // 2. Resolve to absolute path targeting your backend disk uploads workspace folder
    // Adjust relative positioning depending on controller depth directory layout nesting
    const absoluteFilePath = path.join(__dirname, '..', relativePath);

    // 3. Verify the target binary item physically exists on disk space allocation logs
    if (!fs.existsSync(absoluteFilePath)) {
      return res.status(404).json({ success: false, error: 'Physical media payload dropped or missing from server disk workspace.' });
    }

    // 4. Determine file extension suffix mapping flags to dispatch proper content-type descriptors
    const extension = path.extname(absoluteFilePath).toLowerCase();
    let contentType = 'application/octet-stream'; // Standard binary generic fallback allocation block

    if (extension === '.pdf') contentType = 'application/pdf';
    else if (extension === '.jpg' || extension === '.jpeg') contentType = 'image/jpeg';
    else if (extension === '.png') contentType = 'image/png';

    // 5. Set target headers to instruct client browsers to render in-line window frames instead of downloading forced
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', 'inline');

    // Stream the binary payload block over network pipeline buffers
    return fs.createReadStream(absoluteFilePath).pipe(res);

  } catch (err) {
    console.error('Critical document viewer filesystem delivery stream exception:', err);
    return res.status(500).json({ success: false, error: 'Internal pipeline runtime failure streaming document resource.' });
  }
};

const getAdminExamScheduleList = async (req, res) => {
  try {
    const [columns] = await pool.query(`SHOW COLUMNS FROM exams LIKE 'meeting_link'`);
    const hasLinkColumn = columns.length > 0;

    const query = `
      SELECT 
        e.id as examId,
        u.id as candidateId,
        u.full_name as candidate,
        sp.cert_type as rank,
        DATE_FORMAT(e.appointment_date, '%b %e, %Y') as dateLabel,
        e.appointment_time as timeLabel,
        COALESCE(e.examiner_name, '') as examiner,
        COALESCE(e.mode, '') as mode,
        ${hasLinkColumn ? "COALESCE(e.meeting_link, '')" : "''"} as meetingLink,
        e.status
      FROM exams e
      JOIN users u ON e.user_id = u.id
      LEFT JOIN seafarer_profiles sp ON u.id = sp.user_id
      ORDER BY e.appointment_date ASC, e.appointment_time ASC
    `;

    const [rows] = await pool.query(query);

    const formattedSchedules = rows.map(row => ({
      id: row.examId,
      candidateId: row.candidateId,
      candidate: row.candidate,
      rank: row.rank || 'Not Specified',
      dateTime: `${row.dateLabel} — ${row.timeLabel}`,
      examiner: row.examiner,
      mode: row.mode,
      meetingLink: row.meetingLink,
      status: row.status
    }));

    return res.status(200).json({ success: true, schedules: formattedSchedules });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Database pipeline registry synchronization error.' });
  }
};

const allocateExaminerToSlot = async (req, res) => {
  try {

    const {
      candidateId,
      examinerName
    } = req.body;

    if (!candidateId || !examinerName) {
      return res.status(400).json({
        success: false,
        error: 'Candidate identifier or examiner name missing.'
      });
    }

    const [examinerRows] = await pool.query(
      `
      SELECT
        id,
        full_name
      FROM users
      WHERE full_name = ?
      AND role = 'examiner'
      LIMIT 1
      `,
      [examinerName]
    );

    if (examinerRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Examiner record not found.'
      });
    }

    const examiner = examinerRows[0];

 
    const [candidateRows] = await pool.query(
      `
      SELECT
        e.id as examId
      FROM exams e
      WHERE e.user_id = ?
      AND e.status = 'Pending'
      ORDER BY e.id DESC
      LIMIT 1
      `,
      [candidateId]
    );

    if (candidateRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No pending examination booking request found.'
      });
    }

    const candidate = candidateRows[0];

    await pool.query(
      `
      UPDATE exams
      SET
        examiner_name = ?,
        status = 'Confirmed'
      WHERE id = ?
      `,
      [
        examiner.full_name,
        candidate.examId
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Examiner allocated successfully.'
    });

  } catch (err) {

    console.error(
      'Error allocating examiner to slot:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Database error processing examiner assignment.'
    });
  }
};

const updateExamAllotmentDetails = async (req, res) => {
  try {

    const {
      examId,
      examiner,
      mode,
      meetingLink,
      status
    } = req.body;

    if (!examId) {
      return res.status(400).json({
        success: false,
        error: 'Required token identifier missing.'
      });
    }

    const [examRows] = await pool.query(
      `
      SELECT
        e.id,
        e.user_id,
        e.appointment_date,
        e.appointment_time,

        u.full_name as candidate_name,
        u.email as candidate_email

      FROM exams e
      JOIN users u
        ON e.user_id = u.id

      WHERE e.id = ?
      LIMIT 1
      `,
      [examId]
    );

    if (examRows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Exam record not found.'
      });
    }

    const existingExam = examRows[0];

    let examinerData = null;

    if (examiner) {

      const [examinerRows] = await pool.query(
        `
        SELECT
          id,
          full_name,
          email
        FROM users
        WHERE full_name = ?
        AND role = 'examiner'
        LIMIT 1
        `,
        [examiner]
      );

      if (examinerRows.length > 0) {
        examinerData = examinerRows[0];
      }
    }

    await pool.query(
      `
      UPDATE exams
      SET
        examiner_name = ?,
        mode = ?,
        meeting_link = ?,
        status = ?
      WHERE id = ?
      `,
      [
        examiner || null,
        mode || null,
        meetingLink || null,
        status || 'Pending',
        examId
      ]
    );

    if (
      examinerData &&
      mode &&
      meetingLink
    ) {

      const candidate = {
        full_name: existingExam.candidate_name,
        email: existingExam.candidate_email,
        appointment_date: existingExam.appointment_date,
        appointment_time: existingExam.appointment_time,
        mode,
        meeting_link: meetingLink
      };

     // EMAIL TO CANDIDATE
      await dispatchSystemAlertEmail(
        candidate.email,
        oralExamConformationEmailTemplate(
          candidate,
          examinerData
        ).subject,
        oralExamConformationEmailTemplate(
          candidate,
          examinerData
        ).html
      );

      // EMAIL TO EXAMINER
     
      await dispatchSystemAlertEmail(
        examinerData.email,
        oralExamAllotmentEmailTemplate(
          candidate,
          examinerData
        ).subject,
        oralExamAllotmentEmailTemplate(
          candidate,
          examinerData
        ).html
      );

      console.log(
        'Exam allotment emails sent successfully.'
      );
    }
    console.log('updateExamAllotmentDetails HIT');

    return res.status(200).json({
      success: true,
      message: 'Exam allotment updated successfully.'
    });

  } catch (err) {

    console.error(
      'Error updating exam allotment details:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Failed updating parameters inside core table logs.'
    });
  }
};

const getActiveExaminersList = async (req, res) => {
  try {
    // Queries the users table for all matching examiner records safely
    const [rows] = await pool.query(
      `SELECT id, full_name as name FROM users WHERE role = 'examiner' ORDER BY full_name ASC`
    );

    return res.status(200).json({ success: true, examiners: rows });
  } catch (err) {
    console.error('Error pulling examiners from database:', err);
    return res.status(500).json({ success: false, error: 'Database pipeline failure retrieving examiners roster.' });
  }
};

const getAdminRecordingsList = async (req, res) => {
  try {
    const query = `
      SELECT 
        e.id as examId,
        u.full_name as candidate,
        DATE_FORMAT(e.appointment_date, '%b %e, %Y') as dateLabel,
        e.examiner_name as examiner,
        e.status as result,
        e.video_recording as videoPath
      FROM exams e
      JOIN users u ON e.user_id = u.id
      WHERE e.video_recording IS NOT NULL
      ORDER BY e.appointment_date DESC
    `;

    const [rows] = await pool.query(query);

    const formattedRecordings = rows.map(row => ({
      id: row.examId,
      candidate: row.candidate,
      date: row.dateLabel,
      duration: 'Session Saved', // Fallback display string context
      examiner: row.examiner || 'Unassigned',
      result: row.result === 'Passed' ? 'Pass' : row.result === 'Failed' ? 'Fail' : row.result,
      videoUrl: row.videoPath // Contains the actual server filesystem directory string
    }));

    return res.status(200).json({ success: true, recordings: formattedRecordings });
  } catch (err) {
    console.error('Error fetching system audit recordings registry:', err);
    return res.status(500).json({ success: false, error: 'Database failure retrieving audit recordings ledger.' });
  }
};

const getAdminIssuedLettersList = async (req, res) => {
  try {
    // This query pulls anyone who has PASSED their oral exams, 
    // or who already has an entry moving through the issued_letters table.
    const query = `
      SELECT 
        e.id AS id,
        il.reference_number AS certNo,
        u.full_name AS candidate,
        u.email AS email,
        sp.cert_type AS rank,
        DATE_FORMAT(e.appointment_date, '%b %e, %Y') AS issueDate,
        DATE_FORMAT(DATE_ADD(e.appointment_date, INTERVAL 5 YEAR), '%b %e, %Y') AS validUntil,
        e.status AS status
      FROM exams e
      INNER JOIN users u ON e.user_id = u.id
      INNER JOIN seafarer_profiles sp ON u.id = sp.user_id
      LEFT JOIN issued_letters il ON e.id = il.id 
      WHERE e.status IN ('Passed', 'Confirmed', 'Issued')
      ORDER BY e.created_at DESC
    `;

    const [rows] = await pool.query(query);

    return res.status(200).json({ success: true, issuedLetters: rows });
  } catch (err) {
    console.error('Error fetching issued letters ledger:', err);
    return res.status(500).json({ success: false, error: 'Failed retrieving certificates ledger logs from database.' });
  }
};

const downloadOfficialCertificatePDF = async (req, res) => {
  try {
    const { letterId } = req.params;

    // Fetch the target issued letter metadata
    const query = `
      SELECT 
        il.reference_number as certNo,
        il.candidate_name as candidate,
        il.rank_position as rank,
        DATE_FORMAT(il.issue_date, '%d-%b-%Y') as issueDate,
        DATE_FORMAT(DATE_ADD(il.issue_date, INTERVAL 5 YEAR), '%d-%b-%Y') as validUntil,
        il.issuing_authority as authority,
        il.letter_remarks as remarks
      FROM issued_letters il
      WHERE il.id = ?
    `;
    const [rows] = await pool.query(query, [letterId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Certificate record missing from database ledger.' });
    }

    const cert = rows[0];

    // Initialize a clean, standard A4 PDF Document layout with custom page margins
    const doc = new PDFDocument({ size: 'A4', margin: 50 });

    // Configure the browser download attachment headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Certificate_${cert.certNo.replace(/\//g, '_')}.pdf`);

    // Stream the PDFKit output directly down into the Express HTTP response stream
    doc.pipe(res);

    // DRAW CERTIFICATE CONTAINER BORDERS
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
       .lineWidth(3)
       .stroke('#0f172a');

    doc.rect(25, 25, doc.page.width - 50, doc.page.height - 50)
       .lineWidth(1)
       .stroke('#f0a500');

    // HEADER LOGO BRAND TEXT
    doc.moveDown(3);
    doc.fillColor('#062347')
       .fontSize(28)
       .font('Helvetica-Bold')
       .text('SeaVerifyIQ Compliance Portal', { align: 'center' });
    
    doc.moveDown(0.5);
    doc.fillColor('#6c7a89')
       .fontSize(11)
       .font('Helvetica')
       .text('OFFICIAL MARITIME EXAMINATION CLEARANCE VERIFICATION', { align: 'center', letterSpacing: 1 });

    doc.moveDown(2);
    doc.text('------------------------------------------------------------------------------------------------------', { align: 'center' });

    // CORE TITLE
    doc.moveDown(2);
    doc.fillColor('#062347')
       .fontSize(22)
       .font('Helvetica-Bold')
       .text('LETTER OF SUCCESSFUL COMPLETION', { align: 'center' });

    // BODY NARRATIVE CONTEXT STATEMENT
    doc.moveDown(2.5);
    doc.fillColor('#1e293b')
       .fontSize(14)
       .font('Helvetica')
       .text('This official notification serves to verify that candidate seafarer:', { align: 'center' });

    doc.moveDown(1);
    doc.fillColor('#2563eb')
       .fontSize(20)
       .font('Helvetica-Bold')
       .text(cert.candidate, { align: 'center' });

    doc.moveDown(1.2);
    doc.fillColor('#1e293b')
       .fontSize(14)
       .font('Helvetica')
       .text(`has demonstrated the required competency standards during the oral examination for the capacity qualification tier of:`, { align: 'center', lineGap: 4 });

    doc.moveDown(1);
    doc.fillColor('#0f172a')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text(cert.rank, { align: 'center' });

    // EXAMINER ASSESSMENT PERFORMANCE DEBRIEF REMARKS BLOCK
    doc.moveDown(2.5);
    doc.fillColor('#6c7a89')
       .fontSize(11)
       .font('Helvetica-BoldOblique')
       .text('EXAMINER ASSESSMENT REMARKS:', 50);
    
    doc.moveDown(0.5);
    doc.fillColor('#334155')
       .fontSize(12)
       .font('Helvetica-Oblique')
       .text(`"${cert.remarks}"`, { width: doc.page.width - 100, align: 'justify', lineGap: 3 });

    // FOOTER DATA ATTRIBUTE PANELS MATRIX
    doc.moveDown(4);
    const leftColX = 60;
    const rightColX = doc.page.width / 2 + 20;
    const currentY = doc.y;

    // Left Side Metadata Panel Columns
    doc.fillColor('#475569').fontSize(11).font('Helvetica-Bold').text(`CERTIFICATE NO:`, leftColX, currentY);
    doc.fillColor('#0f172a').font('Helvetica').text(cert.certNo, leftColX + 110, currentY);

    doc.fillColor('#475569').font('Helvetica-Bold').text(`DATE OF ISSUE:`, leftColX, currentY + 22);
    doc.fillColor('#0f172a').font('Helvetica').text(cert.issueDate, leftColX + 110, currentY + 22);

    doc.fillColor('#475569').font('Helvetica-Bold').text(`VALID UNTIL:`, leftColX, currentY + 44);
    doc.fillColor('#0f172a').font('Helvetica').text(cert.validUntil, leftColX + 110, currentY + 44);

    // Right Side Metadata Panel Columns (Authority & Official Signature Placeholder Block lines)
    doc.fillColor('#475569').font('Helvetica-Bold').text(`ISSUED BY:`, rightColX, currentY);
    doc.fillColor('#0f172a').font('Helvetica').text(cert.authority, rightColX + 90, currentY);

    doc.moveDown(2);
    doc.fillColor('#94a3b8')
       .text('________________________', rightColX, currentY + 35)
       .fillColor('#475569')
       .font('Helvetica-Bold')
       .text('OFFICIAL ISSUING SIGNATORY', rightColX, currentY + 50, { letterSpacing: 0.5 });

    // Finalize page compilation streaming operations cleanly
    doc.end();

  } catch (err) {
    console.error('PDF Engine error compiling streaming asset downloads:', err);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, error: 'Internal system crash writing document download pipelines.' });
    }
  }
};

const getAdminReviewContext = async (req, res) => {
  try {
    const { candidateId } = req.params;

    if (!candidateId) {
      return res.status(400).json({ success: false, error: 'Candidate parameter token is missing.' });
    }

    // 1. Fetch Primary Seafarer Bio-Profile form details
    const [profileRows] = await pool.query(
      `SELECT * FROM seafarer_profiles WHERE user_id = ? LIMIT 1`, 
      [candidateId]
    );

    // 2. Fetch Sea Service Voyage Matrix records
    const [voyageRows] = await pool.query(
      `SELECT * FROM seafarer_voyage_logs WHERE user_id = ? ORDER BY from_date DESC`, 
      [candidateId]
    );

    // 3. Fetch Active Document Assets from core registry table
    const [assetsRows] = await pool.query(
      `SELECT 
        id, 
        asset_type as type, 
        document_number as docNum, 
        country, 
        status, 
        COALESCE(admin_note, '') as note, 
        file_path as filePath 
       FROM seafarer_assets 
       WHERE user_id = ?`, 
      [candidateId]
    );

    // 4. NESTED LAYER MODIFICATION: Group historical attempts step-by-step
    for (let asset of assetsRows) {
      const [historyRows] = await pool.query(
        `SELECT 
          id, 
          file_path as filePath, 
          status, 
          COALESCE(admin_note, 'No reason note logged.') as note, 
          DATE_FORMAT(archived_at, '%b %e, %Y — %H:%i') as archivedAt
         FROM seafarer_asset_history 
         WHERE asset_id = ? 
         ORDER BY archived_at DESC`, 
        [asset.id]
      );
      
      asset.history = historyRows; // Injects timeline array directly into the asset element
    }

    return res.status(200).json({
      success: true,
      data: {
        profile: profileRows[0] || null,
        logs: voyageRows,
        assets: assetsRows
      }
    });

  } catch (err) {
    console.error('Error compiling review database context payloads:', err);
    return res.status(500).json({ success: false, error: 'Internal system error compiling review folder files.' });
  }
};

const approveAndNotifyAuthority = async (req, res) => {
  const { examId } = req.body;

  if (!examId) {
    return res.status(400).json({ success: false, error: 'Target examination reference token missing.' });
  }

  try {
    // 1. DYNAMICALLY FETCH THE REGISTERED AUTHORITY DESK EMAIL
    // This removes the hardcoded string and dynamically pulls from the database
    const [authorityRows] = await pool.query(
      `SELECT email FROM users WHERE role = 'authority' LIMIT 1`
    );

    // Fallback default address in case the database role isn't provisioned yet
    const authorityEmail = authorityRows[0]?.email;

    // 2. Grab candidate details linked to this specific exam row
    const [details] = await pool.query(`
      SELECT 
        e.id, u.full_name AS candidateName, u.email AS candidateEmail, sp.cert_type AS rank
      FROM exams e
      INNER JOIN users u ON e.user_id = u.id
      INNER JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE e.id = ? LIMIT 1
    `, [examId]);

    if (details.length === 0) {
      return res.status(404).json({ success: false, error: 'Exam entry context record not located.' });
    }

    const examData = details[0];

    // 3. Update exam status to 'Confirmed' to push it onto the Authority dashboard desk queue
    await pool.query(
      `UPDATE exams SET status = 'Confirmed' WHERE id = ?`,
      [examId]
    );

    // Authority
    await dispatchSystemAlertEmail(
      authorityEmail,
      authorityNotificationEmailTemplate(examData, examId).subject,
      authorityNotificationEmailTemplate(examData, examId).html
    );

    // Seafarer Candidate
    await dispatchSystemAlertEmail(
      examData.candidateEmail,
      seafererNotificationEmailTemplate(examData).subject,
      seafererNotificationEmailTemplate(examData).html
    );

    return res.status(200).json({ 
      success: true, 
      message: `Notification successfully dispatched directly to authority desk at ${authorityEmail}!` 
    });

  } catch (err) {
    console.error('Failure inside admin approval routing pipeline:', err);
    return res.status(500).json({ success: false, error: 'Transactional processing pipeline exception error.' });
  }
};

const getAdminDashboardMetrics = async (req, res) => {
  try {

    const [candidateRows] = await pool.query(`
      SELECT COUNT(*) as totalCandidates
      FROM users
      WHERE role = 'seafarer'
    `);


    const [pendingRows] = await pool.query(`
      SELECT COUNT(*) as pendingVerification
      FROM seafarer_assets
      WHERE status = 'Pending'
    `);


    const [examRows] = await pool.query(`
      SELECT COUNT(*) as examsThisMonth
      FROM exams
      WHERE MONTH(appointment_date) = MONTH(CURDATE())
      AND YEAR(appointment_date) = YEAR(CURDATE())
    `);


    const [certRows] = await pool.query(`
      SELECT COUNT(*) as certsIssued
      FROM issued_letters
    `);

    return res.status(200).json({
      success: true,
      metrics: {
        totalCandidates: candidateRows[0].totalCandidates || 0,
        pendingVerification: pendingRows[0].pendingVerification || 0,
        examsThisMonth: examRows[0].examsThisMonth || 0,
        certsIssued: certRows[0].certsIssued || 0
      }
    });

  } catch (err) {

    console.error(
      'Error fetching admin dashboard metrics:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Failed fetching dashboard metrics.'
    });
  }
};

const getAdminRecentActivities = async (req, res) => {
  try {

    const [rows] = await pool.query(`
      SELECT
        u.full_name as candidate,
        'Document submitted' as action,
        sa.status,
        sa.uploaded_at as createdAt
      FROM seafarer_assets sa
      JOIN users u
        ON sa.user_id = u.id

      ORDER BY sa.uploaded_at DESC
      LIMIT 10
    `);

    const formatted = rows.map(item => {

      let statusLabel = 'Pending review';

      if (item.status === 'Approved') {
        statusLabel = 'Certificate ready';
      }

      if (item.status === 'Rejected') {
        statusLabel = 'Review needed';
      }

      return {
        candidate: item.candidate,
        action: item.action,
        status: statusLabel,
        time: new Date(item.createdAt).toLocaleString()
      };
    });

    return res.status(200).json({
      success: true,
      activities: formatted
    });

  } catch (err) {

    console.error(
      'Error fetching recent activities:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Failed fetching recent activities.'
    });
  }
};

module.exports = { fetchPendingDocs, verifyDocument, getAdminDocReviewProfile, getAdminCandidatesList, viewDocumentFile, allocateExaminerToSlot, getAdminExamScheduleList, updateExamAllotmentDetails, getActiveExaminersList, getAdminRecordingsList, getAdminIssuedLettersList, downloadOfficialCertificatePDF, getAdminReviewContext, approveAndNotifyAuthority, getAdminDashboardMetrics, getAdminRecentActivities, sendDocumentReviewSummary };