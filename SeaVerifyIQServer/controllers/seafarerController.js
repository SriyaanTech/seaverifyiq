const pool = require('../config/db');
const SeafarerModel = require('../models/seafarerModel');
const { dispatchSystemAlertEmail } = require('../utils/emailService');
const { documentResubmissionEmailTemplate, preOralsResultPassedEmailTemplate, preOralsResultFailedEmailTemplate } = require('../utils/EmailTemplates');

const saveFullApplication = async (req, res) => {
  try {
    const { userId, personalDetails, addresses, seaService } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'User target verification mapping signature missing.' });
    }

    // 1. Process Core Metadata Form Profile Logs
    const compositeProfileData = {
      ...personalDetails,
      returnAddress: addresses.returnAddress,
      homeAddress: addresses.homeAddress
    };
    await SeafarerModel.upsertProfile(userId, compositeProfileData);

    // 2. Synchronize Voyage Logs Tables
    if (seaService && Array.isArray(seaService)) {
      await SeafarerModel.syncSeaServiceLogs(userId, seaService);
    }

    return res.status(200).json({
      success: true,
      message: 'MSF 4274 parameters persistently mapped to master database ledger!'
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Database pipeline runtime failure processing application.' });
  }
};

const fetchApplicationProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const fullData = await SeafarerModel.getSeafarerFullProfile(userId);
    return res.status(200).json({ success: true, data: fullData });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed loading application register definitions.' });
  }
};

const getDashboardMetrics = async (req, res) => {
  try {
    const { userId } = req.params;

    /**
     * ============================================
     * DOCUMENT METRICS
     * ============================================
     */
    let total = 0;
    let verified = 0;
    let pending = 0;

    try {
      const [docRows] = await pool.query(
        `
        SELECT 
          COUNT(*) as totalDocs,
          SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as verifiedDocs,
          SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pendingDocs
        FROM seafarer_assets
        WHERE user_id = ?
        `,
        [userId]
      );

      total = docRows[0].totalDocs || 0;
      verified = docRows[0].verifiedDocs || 0;
      pending = docRows[0].pendingDocs || 0;

    } catch (docErr) {
      console.warn('Notice: seafarer_assets table access placeholder fallback initialized.');
    }

    /**
     * ============================================
     * EXAM & ISSUED LETTER METRICS
     * ============================================
     */
    let examDateDisplay = 'Not Scheduled';
    let examScheduledTimeline = false;
    let certStatusDisplay = 'Pending';
    let joinAssessmentEnabled = false;
    let meetingLink = null;
    let examinerName = null;
    let assessmentMode = null;
    let assessmentStatus = 'Pending';
    
    // New variable to track if the physical letter exists
    let letterIssuedStatus = false; 

    try {
      // MODIFIED: Added a LEFT JOIN to check if a row exists in issued_letters for this exam
      const [examRows] = await pool.query(
        `
        SELECT
          e.id,
          e.appointment_date,
          e.appointment_time,
          e.examiner_name,
          e.mode,
          e.meeting_link,
          e.status,
          il.id AS issued_letter_id -- If this is not null, a letter exists
        FROM exams e
        LEFT JOIN issued_letters il ON e.id = il.exam_id
        WHERE e.user_id = ?
        ORDER BY e.id DESC
        LIMIT 1
        `,
        [userId]
      );

      if (examRows && examRows.length > 0) {
        const exam = examRows[0];
        examScheduledTimeline = true;
        assessmentStatus = exam.status || 'Pending';
        meetingLink = exam.meeting_link || null;
        examinerName = exam.examiner_name || null;
        assessmentMode = exam.mode || null;

        // LOGIC CHANGE: If a matching row in issued_letters exists, set true
        if (exam.issued_letter_id) {
          letterIssuedStatus = true;
        }

        /**
         * DATE DISPLAY
         */
        if (exam.status === 'Confirmed' || exam.status === 'Pending') {
          const dateObj = new Date(exam.appointment_date);
          const options = { month: 'short', day: 'numeric' };
          examDateDisplay = `${dateObj.toLocaleDateString('en-US', options)} - ${exam.appointment_time}`;
        }

        /**
         * PASSED / ISSUED STATUS
         * Updated to also consider if the letter verification is true
         */
        if (exam.status === 'Passed' || letterIssuedStatus) {
          certStatusDisplay = 'Issued';
          examDateDisplay = 'Completed';
        }

        /**
         * JOIN ASSESSMENT UNLOCK
         */
        joinAssessmentEnabled =
          exam.status === 'Confirmed' &&
          !!exam.meeting_link &&
          !!exam.examiner_name;
      }

    } catch (examTableErr) {
      console.error('Handled table exception within dashboard service registry:', examTableErr.message);
    }

    /**
     * ============================================
     * PROFILE STATUS
     * ============================================
     */
    let profileStatus = 'Pending';
    if (total > 0 && verified === total) {
      profileStatus = 'Verified';
    } else if (total > 0) {
      profileStatus = 'Active';
    }

    /**
     * ============================================
     * MOCK TEST STATUS
     * ============================================
     */
    let mockTestPassed = false;
    try {
      const [mockRows] = await pool.query(
        `
        SELECT status
        FROM candidate_mock_results
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
        `,
        [userId]
      );

      if (mockRows.length > 0 && mockRows[0].status === 'Passed') {
        mockTestPassed = true;
      }
    } catch (mockErr) {
      console.error('Mock test verification sync failure:', mockErr.message);
    }

    /**
     * ============================================
     * FINAL RESPONSE
     * ============================================
     */
    return res.status(200).json({
      success: true,
      metrics: {
        profileStatus,
        verifiedDocs: verified,
        totalDocs: total === 0 ? 8 : total,
        examDate: examDateDisplay,
        certStatus: certStatusDisplay,
        mockTestPassed,
        joinAssessmentEnabled,
        meetingLink,
        examinerName,
        assessmentMode,
        assessmentStatus,
        letterIssued: letterIssuedStatus // Added to the response metrics
      },
      timeline: {
        registered: true,
        profileVerified: total > 0,
        docsApproved: total > 0 && verified === total,
        examScheduled: examScheduledTimeline,
        certIssued: certStatusDisplay === 'Issued' || letterIssuedStatus // Tied to the timeline checklist
      }
    });

  } catch (err) {
    console.error('Critical operational dashboard metrics compiler exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Database dashboard sync failure.'
    });
  }
};

const saveApplicationWithPayment = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.body.userId;

    const personalDetails =
      typeof req.body.personalDetails === 'string'
        ? JSON.parse(req.body.personalDetails)
        : req.body.personalDetails;

    const addresses =
      typeof req.body.addresses === 'string'
        ? JSON.parse(req.body.addresses)
        : req.body.addresses;

    const seaService =
      typeof req.body.seaService === 'string'
        ? JSON.parse(req.body.seaService)
        : req.body.seaService;

    const transactionReceipt =
      typeof req.body.transactionReceipt === 'string'
        ? JSON.parse(req.body.transactionReceipt)
        : req.body.transactionReceipt;

    const priorCocsText =
      typeof req.body.priorCocsData === 'string'
        ? JSON.parse(req.body.priorCocsData)
        : [];

    // --- Extract Terms Flag From Multi-part Body Fields ---
    const termsAccepted = 
      req.body.termsAccepted !== undefined 
        ? parseInt(req.body.termsAccepted, 10) === 1 ? 1 : 0 
        : 0;

    if (!userId || !transactionReceipt?.paymentId) {
      return res.status(400).json({
        success: false,
        error: 'Required payment verification signature attributes are missing.'
      });
    }

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO payments (user_id, payment_id, amount, status) VALUES (?, ?, ?, ?)`,
      [
        userId,
        transactionReceipt.paymentId,
        transactionReceipt.amount || 150.00,
        'Captured'
      ]
    );

    const profileQuery = `
      INSERT INTO seafarer_profiles 
        (
          user_id,
          payment_id,
          cert_type,
          goc_number,
          title,
          surname,
          first_names,
          dob,
          sex,
          place_of_birth,
          country_of_birth,
          nationality,
          return_address,
          home_address,
          smart_funding,
          sponsor_email
        )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

      ON DUPLICATE KEY UPDATE 
        payment_id=?,
        cert_type=?,
        goc_number=?,
        title=?,
        surname=?,
        first_names=?,
        dob=?,
        sex=?,
        place_of_birth=?,
        country_of_birth=?,
        nationality=?,
        return_address=?,
        home_address=?,
        smart_funding=?,
        sponsor_email=?`;

    const profileValues = [
      userId,
      transactionReceipt.paymentId,
      personalDetails.certType,
      personalDetails.gocNumber,
      personalDetails.title,
      personalDetails.surname,
      personalDetails.firstNames,
      personalDetails.dob || null,
      personalDetails.sex,
      personalDetails.placeOfBirth,
      personalDetails.countryOfBirth,
      personalDetails.nationality,
      JSON.stringify(addresses.returnAddress),
      JSON.stringify(addresses.homeAddress),
      personalDetails.smartFunding,
      personalDetails.sponsorEmail
    ];

    const compositeValues = [
      ...profileValues,
      transactionReceipt.paymentId,
      personalDetails.certType,
      personalDetails.gocNumber,
      personalDetails.title,
      personalDetails.surname,
      personalDetails.firstNames,
      personalDetails.dob || null,
      personalDetails.sex,
      personalDetails.placeOfBirth,
      personalDetails.countryOfBirth,
      personalDetails.nationality,
      JSON.stringify(addresses.returnAddress),
      JSON.stringify(addresses.homeAddress),
      personalDetails.smartFunding,
      personalDetails.sponsorEmail
    ];

    await connection.query(profileQuery, compositeValues);

    await connection.query(
      'DELETE FROM sea_service_logs WHERE user_id = ?',
      [userId]
    );

    if (seaService && seaService.length > 0) {
      const logQuery = `
        INSERT INTO sea_service_logs 
          (
            user_id,
            vessel_name,
            imo_number,
            vessel_type,
            gt,
            voyage_type,
            rank_held,
            from_date,
            to_date,
            months,
            days
          )
        VALUES ?`;

      const bulkLogValues = seaService.map(log => [
        userId,
        log.vesselName,
        log.imoNumber,
        log.type,
        log.gt || 0,
        log.voyage,
        log.rank,
        log.from || null,
        log.to || null,
        log.months || 0,
        log.days || 0
      ]);

      await connection.query(logQuery, [bulkLogValues]);
    }

    await connection.query(
      'DELETE FROM seafarer_assets WHERE user_id = ?',
      [userId]
    );

    const bulkAssetValues = [];

    const mandatoryDocumentKeys = [
      'passport_doc',
      'medical_fit',
      'discharge_book_scan',
      'testimonials_pack',
      'stcw_efa',
      'stcw_pssr',
      'stcw_fpff',
      'stcw_pst'
    ];

    mandatoryDocumentKeys.forEach(key => {
      if (req.files && req.files[key] && req.files[key][0]) {
        const fileObj = req.files[key][0];

        // Added termsAccepted as the 9th parameter item element row configuration mapping
        bulkAssetValues.push([
          userId,
          key,
          'STATUTORY_CHECKLIST',
          null,
          null,
          'Belize',
          fileObj.path,
          'Pending',
          termsAccepted
        ]);
      }
    });

    if (req.files && req.files['prior_coc_files']) {
      req.files['prior_coc_files'].forEach((fileObj, index) => {
        const matchingMetaText = priorCocsText[index] || {};

        // Added termsAccepted as the 9th parameter item element row configuration mapping
        bulkAssetValues.push([
          userId,
          'prior_coc',
          matchingMetaText.cocNumber || 'UNKNOWN_REF',
          matchingMetaText.issueDate || null,
          matchingMetaText.expiryDate || null,
          matchingMetaText.country || 'Belize',
          fileObj.path,
          'Pending',
          termsAccepted
        ]);
      });
    }

    if (bulkAssetValues.length > 0) {
      // Updated target insert command parameters schema structure line to explicitly call out terms_accepted
      const assetInsertQuery = `
        INSERT INTO seafarer_assets 
          (
            user_id,
            asset_type,
            document_number,
            issue_date,
            expiry_date,
            country,
            file_path,
            status,
            terms_accepted
          )
        VALUES ?`;

      await connection.query(assetInsertQuery, [bulkAssetValues]);
    }

    // COMMIT DATABASE TRANSACTION
    await connection.commit();

    /**
     * FETCH USER DETAILS
     */
    const [userRows] = await connection.query(
      `SELECT email, full_name FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );

    const userEmail = userRows[0]?.email;
    const fullName =
      userRows[0]?.full_name || personalDetails.firstNames;

    /**
     * EMAIL TO SEAFARER
     */
    if (userEmail) {
      await dispatchSystemAlertEmail(
        userEmail,
        'SeaVerifyIQ Application & Payment Successfully Submitted',
        `
          <h2>Application Submission Successful</h2>

          <p>Hello <strong>${fullName}</strong>,</p>

          <p>
            Your application documents and payment have been submitted successfully.
          </p>

          <div style="background:#f8fafc;padding:15px;border-radius:8px;margin-top:20px;">
            <p><strong>Payment ID:</strong> ${transactionReceipt.paymentId}</p>
            <p><strong>Amount:</strong> $${transactionReceipt.amount || 150}</p>
            <p><strong>Certificate Type:</strong> ${personalDetails.certType}</p>
          </div>

          <p style="margin-top:20px;">
            Your submitted application is now awaiting administrator review.
          </p>

          <p style="margin-top:25px;">
            Regards,<br/>
            <strong>SeaVerifyIQ Operations Team</strong>
          </p>
        `
      );
    }

    /**
     * EMAIL TO ADMIN
     */
    await dispatchSystemAlertEmail(
      process.env.ADMIN_EMAIL,
      'New Seafarer Application Submitted',
      `
        <h2>New Seafarer Application Alert</h2>

        <p>
          A new seafarer application has been submitted successfully.
        </p>

        <div style="background:#f1f5f9;padding:15px;border-radius:8px;margin-top:20px;">
          <p><strong>Name:</strong> ${fullName}</p>
          <p><strong>Email:</strong> ${userEmail}</p>
          <p><strong>Certificate Type:</strong> ${personalDetails.certType}</p>
          <p><strong>Payment ID:</strong> ${transactionReceipt.paymentId}</p>
        </div>

        <p style="margin-top:20px;">
          Please review the uploaded documents from the admin dashboard.
        </p>
      `
    );

    return res.status(200).json({
      success: true,
      message:
        'All profile variables, sea service rows, and files captured securely under master payment ledger!'
    });

  } catch (err) {
    await connection.rollback();

    console.error(
      'ACID Transaction fault processing data packages:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Application verification transactional engine failure.'
    });

  } finally {
    connection.release();
  }
};

const bookOralAssessmentSlot = async (req, res) => {
  try {

    const { userId, appointmentDate, appointmentTime } = req.body;

    if (!userId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        success: false,
        error: 'Required booking parameters are missing.'
      });
    }

    // SAVE SLOT
    const query = `
      INSERT INTO exams
        (
          user_id,
          appointment_date,
          appointment_time,
          examiner_name,
          status
        )
      VALUES (?, ?, ?, NULL, 'Pending')

      ON DUPLICATE KEY UPDATE
        appointment_date = ?,
        appointment_time = ?,
        examiner_name = NULL,
        status = 'Pending'
    `;

    await pool.query(
      query,
      [
        userId,
        appointmentDate,
        appointmentTime,
        appointmentDate,
        appointmentTime
      ]
    );

    // FETCH USER
    const [userRows] = await pool.query(
      `
      SELECT full_name, email
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [userId]
    );

    const user = userRows[0];

    // SEND MAIL TO ADMIN ONLY
    if (user) {

      await dispatchSystemAlertEmail(
        process.env.ADMIN_EMAIL,
        'New Oral Assessment Slot Booking',
        `
          <h2>New Oral Assessment Booking</h2>

          <p>
            A seafarer has successfully booked an oral assessment slot.
          </p>

          <div style="background:#f1f5f9;padding:15px;border-radius:8px;margin-top:20px;">

            <p><strong>Name:</strong> ${user.full_name}</p>

            <p><strong>Email:</strong> ${user.email}</p>

            <p><strong>Exam Date:</strong> ${appointmentDate}</p>

            <p><strong>Exam Time:</strong> ${appointmentTime}</p>

          </div>

          <p style="margin-top:20px;">
            Please login to the admin dashboard
            and assign an examiner.
          </p>
        `
      );
    }

    return res.status(200).json({
      success: true,
      message:
        'Oral examination slot reserved successfully! Awaiting administrator examiner allocation.'
    });

  } catch (err) {

    console.error(
      'Error reserving seafarer exam slot:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Internal pipeline error writing booking record.'
    });
  }
};

const getIssuedLetterForSeafarer = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'User target identification token missing.' });
    }

    // Query issued letters combined with examiner matching details dynamically
    const query = `
      SELECT 
        il.id as letterId,
        il.reference_number as certNo,
        il.candidate_name as candidate,
        il.rank_position as rank,
        DATE_FORMAT(il.issue_date, '%M %d, %Y') as issueDateLabel,
        il.issuing_authority as authority,
        il.letter_remarks as remarks,
        COALESCE(e.examiner_name, 'Chief Board Assessor') as examiner
      FROM issued_letters il
      LEFT JOIN exams e ON il.exam_id = e.id
      WHERE il.user_id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query(query, [userId]);

    if (rows.length === 0) {
      return res.status(200).json({ success: false, message: 'Awaiting assessment grading completion.' });
    }

    return res.status(200).json({ success: true, letter: rows[0] });
  } catch (err) {
    console.error('Error fetching seafarer clearance document:', err);
    return res.status(500).json({ success: false, error: 'Database error reading certificate registries.' });
  }
};

const getSeafarerDocumentsStatusList = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'User unique token identification missing.' });
    }

    const query = `
      SELECT 
        id,
        UPPER(asset_type) as docType,
        document_number as docNum,
        country,
        status,
        COALESCE(admin_note, '') as note,
        DATE_FORMAT(uploaded_at, '%b %e, %Y') as uploadDate
      FROM seafarer_assets
      WHERE user_id = ?
      ORDER BY uploaded_at DESC
    `;

    const [rows] = await pool.query(query, [userId]);

    return res.status(200).json({ success: true, assets: rows });
  } catch (err) {
    console.error('Error compiling candidate document status collections:', err);
    return res.status(500).json({ success: false, error: 'Internal server error reading file status ledger.' });
  }
};

const reuploadRejectedSeafarerAsset = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { assetId } = req.body;
    const newFilePath = req.file ? req.file.path : null;

    if (!assetId || !newFilePath) {
      return res.status(400).json({
        success: false,
        error: 'Required parameters missing.'
      });
    }

    await connection.beginTransaction();

    // 1. Fetch current asset
    const [currentAsset] = await connection.query(
      `SELECT 
          file_path,
          status,
          admin_note,
          user_id,
          asset_type
       FROM seafarer_assets
       WHERE id = ?`,
      [assetId]
    );

    if (currentAsset.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        error: 'Asset row not found.'
      });
    }

    const asset = currentAsset[0];

    // 2. Archive old version
    await connection.query(
      `INSERT INTO seafarer_asset_history
        (asset_id, file_path, status, admin_note)
       VALUES (?, ?, ?, ?)`,
      [
        assetId,
        asset.file_path,
        asset.status,
        asset.admin_note
      ]
    );

    // 3. Update asset
    await connection.query(
      `UPDATE seafarer_assets
       SET
          file_path = ?,
          status = 'Pending',
          admin_note = NULL,
          uploaded_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [newFilePath, assetId]
    );

    // 4. Fetch user details BEFORE commit response
    const [userRows] = await connection.query(
      `SELECT
          u.full_name,
          u.email
       FROM users u
       WHERE u.id = ?
       LIMIT 1`,
      [asset.user_id]
    );

    await connection.commit();

    const user = userRows[0];

    // 5. Send emails
    if (user) {

      // EMAIL TO ADMIN
      await dispatchSystemAlertEmail(
        process.env.ADMIN_EMAIL,
        'Corrected Document Reuploaded By Seafarer',
        `
          <h2>Corrected Document Reuploaded</h2>

          <p>A rejected document has been corrected and re-uploaded.</p>

          <div style="background:#f1f5f9;padding:15px;border-radius:8px;">
            <p><strong>Name:</strong> ${user.full_name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Document Type:</strong> ${asset.asset_type}</p>
          </div>
        `
      );

      // EMAIL TO USER
      await dispatchSystemAlertEmail(
        user.email, 
        documentResubmissionEmailTemplate(user).subject,
        documentResubmissionEmailTemplate(user).html
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Replacement file logged successfully.'
    });

  } catch (err) {

    await connection.rollback();

    console.error(
      'Reupload workflow failure:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Database transaction workflow failure.'
    });

  } finally {
    connection.release();
  }
};

const getCandidateMockTest = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID parameter missing.' });
    }

    // 1. Fetch the user's applied rank string from their profile match layer
    const [profileRows] = await pool.query(
      `SELECT cert_type FROM seafarer_profiles WHERE user_id = ? LIMIT 1`,
      [userId]
    );

    if (profileRows.length === 0) {
      return res.status(404).json({ success: false, error: 'Seafarer registration profile details not found.' });
    }

    const appliedRankText = profileRows[0].cert_type;

    // 2. Resolve the text string down to its numerical index from your mapping ledger table
    const [rankMapRows] = await pool.query(
      `SELECT rank_id FROM rank_mappings WHERE LOWER(rank_text) = LOWER(?) LIMIT 1`,
      [appliedRankText]
    );

    // Fallback default target rank index if mapping text string matches imperfectly
    const targetRankId = rankMapRows.length > 0 ? rankMapRows[0].rank_id : 3;

    // 3. Select exactly 3 random questions from the database matching the target rank
    const [questions] = await pool.query(
      `SELECT id, question_text as question, option_a, option_b, option_c, option_d 
       FROM mock_test_questions 
       WHERE rank_id = ? 
       ORDER BY RAND() LIMIT 3`,
      [targetRankId]
    );

    return res.status(200).json({
      success: true,
      rankText: appliedRankText,
      questions
    });

  } catch (err) {
    console.error('Error compiling candidate customized mock test:', err);
    return res.status(500).json({ success: false, error: 'Internal server error building quiz.' });
  }
};

const submitCandidateMockResult = async (req, res) => {
  try {

    const { userId, responses } = req.body;

    if (!userId || !responses) {
      return res.status(400).json({
        success: false,
        error: 'Invalid payload elements.'
      });
    }

    const questionIds = Object.keys(responses);

    if (questionIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Submission answers grid is completely blank.'
      });
    }

    // Fetch correct options for the submitted question IDs
    const [questions] = await pool.query(
      `
      SELECT id, correct_option
      FROM mock_test_questions
      WHERE id IN (?)
      `,
      [questionIds]
    );

    let correctCount = 0;

    questions.forEach((q) => {

      if (responses[q.id] === q.correct_option) {
        correctCount++;
      }

    });

    const totalQuestions = questions.length;

    const finalStatus =
      (correctCount / totalQuestions) >= 0.66
        ? 'Passed'
        : 'Failed';

        // Store the result in the database
    await pool.query(
      `
      INSERT INTO candidate_mock_results
        (
          user_id,
          score,
          total_questions,
          status
        )
      VALUES (?, ?, ?, ?)
      `,
      [
        userId,
        correctCount,
        totalQuestions,
        finalStatus
      ]
    );

    // Fetch user details for email notification
    const [userRows] = await pool.query(
      `
      SELECT
        full_name,
        email
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [userId]
    );

    const user = userRows[0];

    if (user?.email) {
      if (finalStatus === 'Passed') {
        await dispatchSystemAlertEmail(
          user.email,
          preOralsResultPassedEmailTemplate(user).subject,
          preOralsResultPassedEmailTemplate(user).html
        );
      } else {
        await dispatchSystemAlertEmail(
          user.email,
          preOralsResultFailedEmailTemplate(user).subject,
          preOralsResultFailedEmailTemplate(user).html
        );

      }

    }

    /**
     * ============================================
     * FINAL RESPONSE
     * ============================================
     */

    return res.status(200).json({
      success: true,
      status: finalStatus,
      score: correctCount,
      totalQuestions
    });

  } catch (err) {

    console.error(
      'Error processing quiz calculations transaction:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Database transaction processing failure.'
    });

  }
};

const checkPaymentClearance = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const query = `
      SELECT payment_id, status 
      FROM payments 
      WHERE user_id = ? AND (status = 'Approved' OR status = 'Captured' OR status = 'success') 
      LIMIT 1
    `;
    const [rows] = await pool.query(query, [userId]);
    
    if (rows.length > 0) {
      // Find the rank pre-selected during checkout metadata to auto-populate the form
      const [profileRows] = await pool.query('SELECT cert_type FROM seafarer_profiles WHERE user_id = ? LIMIT 1', [userId]);
      return res.status(200).json({ hasPaid: true, rank: profileRows[0]?.cert_type || '' });
    }
    
    return res.status(200).json({ hasPaid: false });
  } catch (err) {
    console.error('Clearance check exception:', err);
    return res.status(500).json({ error: 'Internal gatekeeper pipeline error.' });
  }
};

const getSeafarerProfile = async (req, res) => {
  try {

    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID missing.'
      });
    }


    const [userRows] = await pool.query(
      `
      SELECT
        id,
        full_name,
        email,
        role,
        created_at
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
      [userId]
    );



    const [profileRows] = await pool.query(
      `
      SELECT
        id,
        user_id,
        payment_id,
        cert_type,
        goc_number,
        title,
        surname,
        first_names,
        dob,
        sex,
        place_of_birth,
        country_of_birth,
        nationality,
        return_address,
        home_address,
        smart_funding,
        sponsor_email,
        created_at,
        updated_at
      FROM seafarer_profiles
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId]
    );



    const [seaServiceRows] = await pool.query(
      `
      SELECT
        id,
        vessel_name,
        imo_number,
        vessel_type,
        gt,
        voyage_type,
        rank_held,
        from_date,
        to_date,
        months,
        days
      FROM sea_service_logs
      WHERE user_id = ?
      ORDER BY from_date DESC
      `,
      [userId]
    );


    const [documentRows] = await pool.query(
      `
      SELECT
        id,
        asset_type,
        document_number,
        issue_date,
        expiry_date,
        country,
        file_path,
        status,
        admin_note,
        terms_accepted,
        uploaded_at
      FROM seafarer_assets
      WHERE user_id = ?
      ORDER BY uploaded_at DESC
      `,
      [userId]
    );



    let parsedProfile = null;

    if (profileRows.length > 0) {

      parsedProfile = {
        ...profileRows[0],

        return_address:
          typeof profileRows[0].return_address === 'string'
            ? JSON.parse(profileRows[0].return_address || '{}')
            : profileRows[0].return_address,

        home_address:
          typeof profileRows[0].home_address === 'string'
            ? JSON.parse(profileRows[0].home_address || '{}')
            : profileRows[0].home_address
      };
    }


    return res.status(200).json({
      success: true,

      user:
        userRows.length > 0
          ? userRows[0]
          : null,

      profile: parsedProfile,

      seaService:
        seaServiceRows || [],

      documents:
        documentRows || []
    });

  } catch (err) {

    console.error(
      'Profile fetch error:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Failed loading seafarer profile.'
    });
  }
};

const updateSeafarerProfile = async (req, res) => {

  const connection = await pool.getConnection();

  try {

  

    const {
      userId,

      // USERS TABLE
      email,

      // PROFILE TABLE
      cert_type,
      goc_number,
      title,
      surname,
      first_names,
      dob,
      sex,
      place_of_birth,
      country_of_birth,
      nationality,
      smart_funding,
      sponsor_email,

      // ADDRESS OBJECTS
      return_address,
      home_address,

      // SEA SERVICE
      seaService

    } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID missing.'
      });
    }

    await connection.beginTransaction();

    // AUTO GENERATE FULL NAME
    const generatedFullName =
      `${title || ''} ${first_names || ''} ${surname || ''}`
        .replace(/\s+/g, ' ')
        .trim();

    // UPDATE USERS TABLE
    await connection.query(
      `
      UPDATE users
      SET
        full_name = ?,
        email = ?
      WHERE id = ?
      `,
      [
        generatedFullName,
        email,
        userId
      ]
    );

    // CHECK EXISTING PROFILE
    const [existingProfile] = await connection.query(
      `
      SELECT id
      FROM seafarer_profiles
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId]
    );

    // INSERT PROFILE
    if (existingProfile.length === 0) {

      await connection.query(
        `
        INSERT INTO seafarer_profiles
        (
          user_id,
          cert_type,
          goc_number,
          title,
          surname,
          first_names,
          dob,
          sex,
          place_of_birth,
          country_of_birth,
          nationality,
          return_address,
          home_address,
          smart_funding,
          sponsor_email
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          cert_type,
          goc_number,
          title,
          surname,
          first_names,
          dob || null,
          sex,
          place_of_birth,
          country_of_birth,
          nationality,
          JSON.stringify(return_address || {}),
          JSON.stringify(home_address || {}),
          smart_funding,
          sponsor_email
        ]
      );

    } else {

      // UPDATE PROFILE
      await connection.query(
        `
        UPDATE seafarer_profiles
        SET
          cert_type = ?,
          goc_number = ?,
          title = ?,
          surname = ?,
          first_names = ?,
          dob = ?,
          sex = ?,
          place_of_birth = ?,
          country_of_birth = ?,
          nationality = ?,
          return_address = ?,
          home_address = ?,
          smart_funding = ?,
          sponsor_email = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
        `,
        [
          cert_type,
          goc_number,
          title,
          surname,
          first_names,
          dob || null,
          sex,
          place_of_birth,
          country_of_birth,
          nationality,
          JSON.stringify(return_address || {}),
          JSON.stringify(home_address || {}),
          smart_funding,
          sponsor_email,
          userId
        ]
      );
    }

    // SEA SERVICE UPDATE
    if (seaService && Array.isArray(seaService)) {

      await connection.query(
        `
        DELETE FROM sea_service_logs
        WHERE user_id = ?
        `,
        [userId]
      );

      if (seaService.length > 0) {

        const seaServiceValues = seaService.map((log) => ([
          userId,
          log.vessel_name || log.vesselName,
          log.imo_number || log.imoNumber,
          log.vessel_type || log.type,
          log.gt || 0,
          log.voyage_type || log.voyage,
          log.rank_held || log.rank,
          log.from_date || log.from || null,
          log.to_date || log.to || null,
          log.months || 0,
          log.days || 0
        ]));

        await connection.query(
          `
          INSERT INTO sea_service_logs
          (
            user_id,
            vessel_name,
            imo_number,
            vessel_type,
            gt,
            voyage_type,
            rank_held,
            from_date,
            to_date,
            months,
            days
          )
          VALUES ?
          `,
          [seaServiceValues]
        );
      }
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Seafarer profile updated successfully.'
    });

  } catch (err) {

    await connection.rollback();

    console.error(
      'Profile update error:',
      err
    );

    return res.status(500).json({
      success: false,
      error: 'Failed updating seafarer profile.'
    });

  } finally {

    connection.release();
  }
};

const submitPaidApplication = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { userId, personalDetails, addresses, seaService, priorCocsData } = req.body;
    
    // Parse JSON strings safely from FormData payload bodies
    const parsedPersonal = typeof personalDetails === 'string' ? JSON.parse(personalDetails) : personalDetails || {};
    const parsedAddresses = typeof addresses === 'string' ? JSON.parse(addresses) : addresses || {};
    const parsedSeaService = typeof seaService === 'string' ? JSON.parse(seaService) : seaService || [];
    const parsedPriorCocs = typeof priorCocsData === 'string' ? JSON.parse(priorCocsData) : [];

    await connection.beginTransaction();

    // 1. Pull the payment_id created upfront by the Stripe Webhook to keep data consistent
    const [paymentRows] = await connection.query(
      `SELECT payment_id FROM payments WHERE user_id = ? AND status = 'Approved' LIMIT 1`, 
      [userId]
    );
    const activePaymentId = paymentRows[0]?.payment_id || 'PAID-UPFRONT-VERIFIED';

    // 2. Upsert profile fields based on your exact 19-column database table layout
    // const profileQuery = `
    //   INSERT INTO seafarer_profiles 
    //     (user_id, payment_id, cert_type, goc_number, title, surname, first_names, dob, sex, place_of_birth, country_of_birth, nationality, return_address, home_address, smart_funding, sponsor_email)
    //   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    //   ON DUPLICATE KEY UPDATE 
    //     goc_number = ?, 
    //     title = ?, 
    //     surname = ?, 
    //     first_names = ?, 
    //     dob = ?, 
    //     sex = ?, 
    //     place_of_birth = ?, 
    //     country_of_birth = ?, 
    //     nationality = ?, 
    //     return_address = ?, 
    //     home_address = ?, 
    //     smart_funding = ?, 
    //     sponsor_email = ?,
    //     updated_at = CURRENT_TIMESTAMP`;

    // const insertValues = [
    //   userId, 
    //   activePaymentId, 
    //   parsedPersonal.certType, 
    //   parsedPersonal.gocNumber, 
    //   parsedPersonal.title, 
    //   parsedPersonal.surname, 
    //   parsedPersonal.firstNames, 
    //   parsedPersonal.dob || null, 
    //   parsedPersonal.sex, 
    //   parsedPersonal.placeOfBirth, 
    //   parsedPersonal.countryOfBirth, 
    //   parsedPersonal.nationality, 
    //   JSON.stringify(parsedAddresses.returnAddress || {}), 
    //   JSON.stringify(parsedAddresses.homeAddress || {}), 
    //   parsedPersonal.smartFunding || 'No', 
    //   parsedPersonal.sponsorEmail || null
    // ];

    // const updateValues = [
    //   parsedPersonal.gocNumber, 
    //   parsedPersonal.title,
    //   parsedPersonal.surname, 
    //   parsedPersonal.firstNames, 
    //   parsedPersonal.dob || null, 
    //   parsedPersonal.sex, 
    //   parsedPersonal.placeOfBirth, 
    //   parsedPersonal.countryOfBirth, 
    //   parsedPersonal.nationality, 
    //   JSON.stringify(parsedAddresses.returnAddress || {}), 
    //   JSON.stringify(parsedAddresses.homeAddress || {}), 
    //   parsedPersonal.smartFunding || 'No', 
    //   parsedPersonal.sponsorEmail || null
    // ];

    // await connection.query(profileQuery, [...insertValues, ...updateValues]);

    const profileQuery = `
      INSERT INTO seafarer_profiles 
        (
          user_id, payment_id, cert_type, goc_number, title, surname, 
          first_names, dob, sex, place_of_birth, country_of_birth, 
          nationality, return_address, home_address, smart_funding, sponsor_email
        )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        payment_id       = VALUES(payment_id),   -- Fix 1: Now updates payment record signatures
        cert_type        = VALUES(cert_type),    -- Fix 2: Now updates dropdown changes successfully
        goc_number       = VALUES(goc_number), 
        title            = VALUES(title), 
        surname          = VALUES(surname), 
        first_names      = VALUES(first_names), 
        dob              = VALUES(dob), 
        sex              = VALUES(sex), 
        place_of_birth   = VALUES(place_of_birth), 
        country_of_birth = VALUES(country_of_birth), 
        nationality      = VALUES(nationality), 
        return_address   = VALUES(return_address), 
        home_address     = VALUES(home_address), 
        smart_funding    = VALUES(smart_funding), 
        sponsor_email    = VALUES(sponsor_email),
        updated_at       = CURRENT_TIMESTAMP;
    `;

    const insertValues = [
      userId, 
      activePaymentId, 
      parsedPersonal.certType, 
      parsedPersonal.gocNumber, 
      parsedPersonal.title, 
      parsedPersonal.surname, 
      parsedPersonal.firstNames, 
      parsedPersonal.dob || null, 
      parsedPersonal.sex, 
      parsedPersonal.placeOfBirth, 
      parsedPersonal.countryOfBirth, 
      parsedPersonal.nationality, 
      JSON.stringify(parsedAddresses.returnAddress || {}), 
      JSON.stringify(parsedAddresses.homeAddress || {}), 
      parsedPersonal.smartFunding || 'No', 
      parsedPersonal.sponsorEmail || null
    ];

    // CLEANER execution: pass ONLY insertValues. No trailing updateValues array mapping required!
    await connection.query(profileQuery, insertValues);

    // 3. Re-write user's official sea service log entries
    await connection.query('DELETE FROM sea_service_logs WHERE user_id = ?', [userId]);
    if (parsedSeaService.length > 0) {
      const logQuery = `
        INSERT INTO sea_service_logs 
          (user_id, vessel_name, imo_number, vessel_type, gt, voyage_type, rank_held, from_date, to_date, months, days) 
        VALUES ?`;
      
      const bulkLogValues = parsedSeaService.map(log => [
        userId, 
        log.vesselName, 
        log.imoNumber, 
        log.type, 
        log.gt || 0, 
        log.voyage, 
        log.rank, 
        log.from || null, 
        log.to || null, 
        log.months || 0, 
        log.days || 0
      ]);
      await connection.query(logQuery, [bulkLogValues]);
    }

    // 4. Clear old and process newly uploaded statutory file assets checklists 
    await connection.query('DELETE FROM seafarer_assets WHERE user_id = ?', [userId]);
    const bulkAssetValues = [];
    
    const checklistFields = [
      'passport_doc',
      'medical_fit',
      'discharge_book_scan',
      'testimonials_pack',
      'stcw_efa',
      'stcw_pssr',
      'stcw_fpff',
      'stcw_pst',

      'add_course_doc',
      'tank_chem_gas'
    ];
    checklistFields.forEach(field => {
      if (req.files && req.files[field] && req.files[field][0]) {
        // user_id, asset_type, document_number, issue_date, expiry_date, country, file_path, status, terms_accepted
        bulkAssetValues.push([userId, field, 'STATUTORY_CHECKLIST', null, null, 'Belize', req.files[field][0].path, 'Pending', 1]);
      }
    });

    // Map any secondary dynamic CoC fields
    if (req.files && req.files['prior_coc_files']) {
      req.files['prior_coc_files'].forEach((fileObj, index) => {
        const meta = parsedPriorCocs[index] || {};
        bulkAssetValues.push([userId, 'prior_coc', meta.cocNumber || 'UNKN_REF', meta.issueDate || null, meta.expiryDate || null, meta.country || 'Belize', fileObj.path, 'Pending', 1]);
      });
    }

    if (bulkAssetValues.length > 0) {
      const assetQuery = `
        INSERT INTO seafarer_assets 
          (user_id, asset_type, document_number, issue_date, expiry_date, country, file_path, status, terms_accepted) 
        VALUES ?`;
      await connection.query(assetQuery, [bulkAssetValues]);
    }

    // All elements verified successfully! Commit transaction block.
    await connection.commit();
    return res.status(200).json({ success: true, message: 'Application documentation submitted successfully!' });

  } catch (err) {
    await connection.rollback();
    console.error('❌ Ingestion Error in submitPaidApplication:', err);
    return res.status(500).json({ success: false, error: 'Application documentation verification processing failure.' });
  } finally {
    connection.release();
  }
};

const getMockResults = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID missing.'
      });
    }

    // REMOVED "LIMIT 1" to capture all historic matches
    const [resultRows] = await pool.query(
      `
      SELECT score, total_questions, completed_at
      FROM candidate_mock_results
      WHERE user_id = ?
      ORDER BY completed_at DESC
      `,
      [userId]
    );

    if (resultRows.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No mock test results found for this user.',
        results: []
      });
    }

    return res.status(200).json({
      success: true,
      results: resultRows 
    });
  } catch (err) {
    console.error('❌ Ingestion Error in getMockResults:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve mock test results.' });
  }
};

module.exports = { getMockResults, submitPaidApplication, getSeafarerProfile, updateSeafarerProfile, checkPaymentClearance, saveFullApplication, fetchApplicationProfile, getDashboardMetrics, saveApplicationWithPayment, bookOralAssessmentSlot, getIssuedLetterForSeafarer, getSeafarerDocumentsStatusList, reuploadRejectedSeafarerAsset, getCandidateMockTest, submitCandidateMockResult };