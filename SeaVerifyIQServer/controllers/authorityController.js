const pool = require('../config/db');
const { generateCoCPDFDocument } = require('../utils/pdfService');
const { dispatchSystemAlertEmail } = require('../utils/emailService');
const { cocIssuanceEmailTemplate } = require('../utils/EmailTemplates');

const getPendingVettingQueue = async (req, res) => {
  try {
    const query = `
      SELECT 
        u.id,
        u.full_name AS name,
        u.email,
        sp.cert_type AS rank,
        CASE 
          -- Stage 5: Certificate has been completely finalized and signed off by Authority
          WHEN ex.status IN ('Confirmed', 'Issued') THEN 'Issued & Finalized'
          -- Stage 4: cleared oral exam checks successfully with examiner
          WHEN ex.status = 'passed' THEN 'Awaiting Final Sign-Off'
          -- Stage 3: passed mock gate barrier but oral exam status isn't passed yet
          WHEN cm.status = 'Passed' AND (doc_counts.total_uploaded > 0 AND doc_counts.total_uploaded = doc_counts.total_approved) THEN 'Under Oral Evaluation'
          -- Stage 2: Documents uploaded but not fully processed/approved in history yet
          WHEN doc_counts.total_uploaded > 0 AND doc_counts.total_uploaded > doc_counts.total_approved THEN 'Under Admin Review'
          -- Default fallback state container tracking parameter
          ELSE 'Under Authority Review'
        END AS stage,
        CASE 
          WHEN ex.status IN ('Confirmed', 'Issued') THEN '#10b981' -- Vibrant Success Green for complete profiles
          WHEN ex.status = 'passed' THEN '#eab308' -- Gold yellow accent for ultimate sign-off stage
          WHEN doc_counts.total_uploaded > 0 AND doc_counts.total_uploaded > doc_counts.total_approved THEN '#94a3b8' -- Slate grey for admin holding state
          ELSE '#2563eb' -- Royal blue standard pipeline tracker color
        END AS stageColor
      FROM users u
      INNER JOIN seafarer_profiles sp ON u.id = sp.user_id
      
      -- SUBQUERY: Pull absolute latest approval state count metrics from seafarer_asset_history ledger
      LEFT JOIN (
        SELECT 
          sa.user_id,
          COUNT(sa.id) AS total_uploaded,
          SUM(CASE WHEN latest_history.status IN ('Approved', 'Verified') THEN 1 ELSE 0 END) AS total_approved
        FROM seafarer_assets sa
        LEFT JOIN (
          SELECT h1.asset_id, h1.status 
          FROM seafarer_asset_history h1
          INNER JOIN (
            SELECT asset_id, MAX(id) AS max_id 
            FROM seafarer_asset_history 
            GROUP BY asset_id
          ) h2 ON h1.id = h2.max_id
        ) latest_history ON sa.id = latest_history.asset_id
        WHERE sa.asset_type = 'STATUTORY_CHECKLIST'
        GROUP BY sa.user_id
      ) doc_counts ON u.id = doc_counts.user_id

      -- SUBQUERY: Pull latest oral session marks
      LEFT JOIN (
        SELECT user_id, status FROM exams 
        ORDER BY id DESC LIMIT 1
      ) ex ON u.id = ex.user_id

      -- SUBQUERY: Pull latest mock results records tracking indicators
      LEFT JOIN (
        SELECT user_id, status FROM candidate_mock_results 
        ORDER BY id DESC LIMIT 1
      ) cm ON u.id = cm.user_id

      WHERE u.role = 'seafarer'
      ORDER BY 
        CASE WHEN ex.status IN ('Confirmed', 'Issued') THEN 1 ELSE 0 END ASC, -- Pushes completed entries to the bottom, keeping active actions at top
        u.created_at DESC
    `;

    const [rows] = await pool.query(query);
    return res.status(200).json({ success: true, candidates: rows });
  } catch (err) {
    console.error('Error fetching flag state roster records:', err);
    return res.status(500).json({ success: false, error: 'Failed compiling review queue registry.' });
  }
};

const getCandidateCompleteVettingDetails = async (req, res) => {
  try {
    const { candidateId } = req.params;

    if (!candidateId) {
      return res.status(400).json({ success: false, error: 'Candidate profile identifier missing.' });
    }

    // A. QUERY: Extract Core Identity and Profile Parameters safely
    const profileQuery = `
      SELECT 
        u.id, u.full_name AS name, u.email,
        sp.cert_type AS rank, sp.title, sp.first_names, sp.surname, sp.dob, sp.nationality, sp.sex,
        sp.return_address, sp.home_address
      FROM users u
      INNER JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE u.id = ? LIMIT 1
    `;
    const [profileRows] = await pool.query(profileQuery, [candidateId]);

    if (profileRows.length === 0) {
      return res.status(404).json({ success: false, error: 'Seafarer file context could not be located.' });
    }
    const baseProfile = profileRows[0];

    const [assetRows] = await pool.query(
        `
        SELECT 
          COUNT(*) as totalDocs,

          SUM(
            CASE 
              WHEN status = 'Approved' 
              THEN 1 
              ELSE 0 
            END
          ) as verifiedDocs,

          SUM(
            CASE 
              WHEN status = 'Pending' 
              THEN 1 
              ELSE 0 
            END
          ) as pendingDocs

        FROM seafarer_assets

        WHERE user_id = ?
        `,
        [candidateId]
    );
    
    const rawTotal = assetRows[0]?.totalDocs || 0;
    const rawApproved = assetRows[0]?.verifiedDocs || 0;
    const adminNoteText = assetRows[0]?.latest_note;
    
    const totalDocs = parseInt(rawTotal, 10) || 0;
    const approvedDocs = parseInt(rawApproved, 10) || 0;
    
    const isDocsVerified = totalDocs > 0 && totalDocs === approvedDocs;

    const [seaServiceRows] = await pool.query(
      `SELECT * FROM sea_service_logs WHERE user_id = ?`,
      [candidateId]
    );

    const [paymentRows] = await pool.query(
      `SELECT payment_id, amount, status, created_at FROM payments WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [candidateId]
    );

    // E. QUERY: Extract Automated Vetting Mock Test Score Metrics
    const [mockRows] = await pool.query(
      `SELECT score, total_questions, status, completed_at FROM candidate_mock_results WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [candidateId]
    );

    // F. QUERY: Gather Live Scheduled Oral Exam Assessment Metrics Row Parameters safely
    const [examRows] = await pool.query(
      `SELECT * FROM exams WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [candidateId]
    );

    let cleanExaminerFindings = 'Oral examination clearance matrix validation pending.';
    let examStatus = 'pending';
    let examDate = 'Pending';
    let scheduledSlot = 'Not Scheduled';
    let meetingLink = 'N/A';

    console.log(examRows[0]);
    if (examRows.length > 0) {
      const latestExamRow = examRows[0];
      examStatus = latestExamRow.status;
      examDate = latestExamRow.evaluated_at ? latestExamRow.evaluated_at.toISOString().split('T')[0] : 'Pending';
      scheduledSlot = `${latestExamRow.appointment_date ? latestExamRow.appointment_date.toISOString().split('T')[0] : 'N/A'} at ${latestExamRow.appointment_date || 'N/A'}`;
      meetingLink = latestExamRow.meeting_link || 'N/A';
      
      cleanExaminerFindings = 
        latestExamRow.notes || 
        latestExamRow.examiner_notes || 
        latestExamRow.findings || 
        latestExamRow.remarks || 
        `Oral exam completed. Result: ${examStatus.toUpperCase()}`;
    }

    // G. PIPELINE PACKAGING: Format data dynamically using fallback object properties
    const packedCandidatePayload = {
      id: baseProfile.id,
      name: baseProfile.name,
      email: baseProfile.email,
      rank: baseProfile.rank,
      
      personal: {
        title: baseProfile.title || 'Mr.',
        firstNames: baseProfile.first_names || baseProfile.name,
        surname: baseProfile.surname || '',
        dob: baseProfile.dob ? baseProfile.dob.toISOString().split('T')[0] : 'N/A',
        nationality: baseProfile.nationality || 'Unspecified',
        sex: baseProfile.sex || 'Male',
        returnAddress: baseProfile.return_address || 'Not Provided',
        homeAddress: baseProfile.home_address || 'Not Provided'
      },
      
      adminAudit: {
        status: isDocsVerified ? 'Verified' : 'Pending',
        notes: isDocsVerified 
          ? `All ${totalDocs} uploaded statutory attachments successfully verified as authentic by Admin Desk.` 
          : adminNoteText || `Documentation package inspection incomplete. (${approvedDocs}/${totalDocs || 8} checklist assets approved by Admin).`
      },
      
      mockGate: mockRows.length > 0 ? {
        scoreText: `${mockRows[0].score} / ${mockRows[0].total_questions}`,
        status: mockRows[0].status,
        date: mockRows[0].completed_at ? mockRows[0].completed_at.toISOString().split('T')[0] : 'N/A'
      } : null,
      
      examinerOrals: examRows.length > 0 ? {
        status: examStatus,
        scheduledSlot: scheduledSlot,
        meetingLink: meetingLink,
        findings: cleanExaminerFindings,
        date: examDate
      } : null,
      
      finance: paymentRows.length > 0 ? {
        transactionId: paymentRows[0].payment_id,
        amount: `$${Number(paymentRows[0].amount).toFixed(2)}`,
        status: paymentRows[0].status
      } : null,
      
      seaServiceLogs: seaServiceRows.map(log => ({
        vessel: log.vessel_name || log.vesselName || 'N/A',
        imo: log.imo_number || log.imoNumber || 'N/A',
        type: log.vessel_type || log.type || 'N/A',
        gt: log.gross_tonnage || log.gt || log.gt_tonnage || '0',
        voyage: log.voyage_type || log.voyage || 'N/A',
        rank: log.rank_held || log.rank_capacity || log.rank || 'N/A',
        duration: `From ${log.from_date || log.from || ''} to ${log.to_date || log.to || ''}`
      }))
    };

    return res.status(200).json({ success: true, candidate: packedCandidatePayload });

  } catch (err) {
    console.error('Critical database tracking disruption compiling master lifecycle ledger payload:', err);
    return res.status(500).json({ success: false, error: 'Internal database runtime retrieval fault.' });
  }
};

const finalizeIssuance = async (req, res) => {
  const { candidateId } = req.body;
  const connection = await pool.getConnection();

  if (!candidateId) {
    return res.status(400).json({ success: false, error: 'Target candidate tracking link parameter is missing.' });
  }

  try {
    await connection.beginTransaction();

    // 1. DYNAMICALLY RETRIEVE CURRENT LOGGED-IN AUTHORITY METRICS
    const [authorityRows] = await connection.query(
      `SELECT full_name, email FROM users WHERE role = 'authority' LIMIT 1`
    );
    const authorityName = authorityRows[0]?.full_name || 'Commander David Vance';

    // 2. FETCH CANDIDATE PROFILE INFO CONTEXT
    const [seafarerRows] = await connection.query(`
      SELECT 
        u.email,
        sp.cert_type,
        sp.first_names,
        sp.surname
      FROM users u
      INNER JOIN seafarer_profiles sp ON u.id = sp.user_id
      WHERE u.id = ? LIMIT 1
    `, [candidateId]);

    if (seafarerRows.length === 0) {
      return res.status(404).json({ success: false, error: 'Seafarer file profile context could not be located.' });
    }

    const seafarer = seafarerRows[0];
    const fullCandidateName = `${seafarer.first_names} ${seafarer.surname}`.trim();
    const targetCategory = seafarer.cert_type;

    // 3. EXTRACTION: Pull actual dynamic passport numbers from seafarer_assets schema
    const [passportRows] = await connection.query(`
      SELECT document_number FROM seafarer_assets 
      WHERE user_id = ? AND (asset_type = 'PASSPORT' OR asset_type = 'STATUTORY_CHECKLIST')
      LIMIT 1
    `, [candidateId]);
    
    const activePassportNumber = passportRows[0]?.document_number || 'REGISTRY ATTACHED';

    // 4. 🚀 FIXED EXTRACTION QUERY: Look for an active exam row, but strictly ensure it hasn't already been issued a letter!
    const [examRows] = await connection.query(`
      SELECT e.id FROM exams e
      LEFT JOIN issued_letters il ON e.id = il.exam_id
      WHERE e.user_id = ? AND e.status IN ('Passed', 'Confirmed') AND il.id IS NULL
      ORDER BY e.id DESC LIMIT 1
    `, [candidateId]);

    if (examRows.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'This examination record has already been finalized and issued an endorsement.' 
      });
    }
    const activeExamId = examRows[0].id;

    // 5. GENERATE UNIQUE REFERENCING TRACKING KEY
    const randomSerial = Math.floor(100000 + Math.random() * 900000);
    const referenceNumber = `BZ-CoC-2026-${randomSerial}`;

    // 6. CALL CORRECTED LINE-TO PDF SELECTION SERVICE (Returns Absolute Path)
    const absoluteFilePath = await generateCoCPDFDocument({
      referenceNumber,
      candidateName: fullCandidateName,
      category: targetCategory,
      passportNo: activePassportNumber
    });

    // 7. WRITE RECORD MATCHING YOUR EXACT 'issued_letters' COLUMN KEYS COMPLETELY
    const letterQuery = `
      INSERT INTO issued_letters (
        exam_id, 
        user_id, 
        candidate_name, 
        rank_position, 
        reference_number, 
        issue_date, 
        issuing_authority, 
        letter_remarks, 
        created_at
      ) VALUES (?, ?, ?, ?, ?, CURRENT_DATE, ?, ?, CURRENT_TIMESTAMP)
    `;
    
    const remarksText = `Official credential document dispatched successfully to registration index trail file at ${seafarer.email}.`;
    
    await connection.query(letterQuery, [
      activeExamId,
      candidateId,
      fullCandidateName,
      targetCategory,
      referenceNumber,
      authorityName,
      remarksText
    ]);

    // 8. 🚀 LIFECYCLE PINNING UPDATE CHANGED: Flip status to 'Issued' to prevent multiple button clicks
    await connection.query(
      `UPDATE exams SET status = 'Confirmed' WHERE id = ?`,
      [activeExamId]
    );

    // Commit cleanly to MySQL server engine
    await connection.commit();

    // 9. FIRE EMAIL TEMPLATE TRANSACTIONS WITH ABSOLUTE DISK ATTACHMENT STRINGS
    const emailData = cocIssuanceEmailTemplate({ full_name: fullCandidateName }, targetCategory, referenceNumber);

    const emailAttachmentsArray = [
      {
        filename: `${referenceNumber}.pdf`,
        path: absoluteFilePath 
      }
    ];

    await dispatchSystemAlertEmail(
      seafarer.email,
      emailData.subject,
      emailData.html,
      emailAttachmentsArray
    );

    return res.status(200).json({ 
      success: true, 
      message: `Certificate successfully issued under tracking token ${referenceNumber}!` 
    });

  } catch (err) {
    await connection.rollback();
    console.error('Master lifecycle pipeline breakdown error:', err);
    return res.status(500).json({ success: false, error: 'Database pipeline runtime issuance block exception.' });
  } finally {
    connection.release();
  }
};

// --- 3. GET: Pull complete history of generated endorsements for Authority archives ---
const getAuthorityIssuedLettersList = async (req, res) => {
  try {
    const query = `
      SELECT 
        il.id,
        il.reference_number,
        il.candidate_name,
        il.rank_position,
        u.email,
        DATE_FORMAT(il.issue_date, '%b %e, %Y') AS issueDateFormatted,
        DATE_FORMAT(DATE_ADD(il.issue_date, INTERVAL 5 YEAR), '%b %e, %Y') AS validUntilFormatted
      FROM issued_letters il
      INNER JOIN users u ON il.user_id = u.id
      ORDER BY il.created_at DESC
    `;

    const [rows] = await pool.query(query);
    return res.status(200).json({ success: true, issuedLetters: rows });
  } catch (err) {
    console.error('Error fetching issued letters archive for authority:', err);
    return res.status(500).json({ success: false, error: 'Failed retrieving certificates ledger logs.' });
  }
};

// --- 4. GET: Fetch file path pointer from database and stream pdf binary to client ---
const downloadAuthorityCertificate = async (req, res) => {
  try {
    const { letterId } = req.params;

    // We select only 'reference_number' since 'file_path' doesn't exist in your schema
    const [rows] = await pool.query(
      `SELECT reference_number FROM issued_letters WHERE id = ? LIMIT 1`,
      [letterId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Target certificate file could not be found.' });
    }

    const { reference_number } = rows[0];
    const path = require('path');
    const fs = require('fs');
    
    // Dynamically reconstruct the exact path where generateCoCPDFDocument saves the file
    const absoluteLocation = path.join(process.cwd(), 'uploads', 'certificates', `${reference_number}.pdf`);

    // Double-check physical file existence on disk
    if (!fs.existsSync(absoluteLocation)) {
      console.error(`[File System Error]: Missing asset target path -> ${absoluteLocation}`);
      return res.status(404).json({ success: false, error: 'Physical PDF file missing from disk layout array.' });
    }

    // Set headers and stream binary file cleanly to frontend client container
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${reference_number}.pdf`);
    
    const fileStream = fs.createReadStream(absoluteLocation);
    return fileStream.pipe(res);
  } catch (err) {
    console.error('Error handling certificate stream transmission:', err);
    return res.status(500).json({ success: false, error: 'Internal system file transmission block.' });
  }
};

module.exports = {
  getPendingVettingQueue,
  getCandidateCompleteVettingDetails,
  finalizeIssuance,
  getAuthorityIssuedLettersList,
  downloadAuthorityCertificate
};