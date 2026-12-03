export const registerEmailTemplate = (full_name, otpCode) => {
  return {
    subject: 'Welcome to Sea Verifier IQ - Registration Successful',
    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;line-height:1.7;color:#334155;">
        <h2 style="color:#0f172a;">Welcome to Sea Verifier IQ</h2>
        
        <p>Dear <strong>${full_name}</strong>,</p>
        
        <p>Thank you for registering on the Sea Verifier IQ digital platform of the Belize Flag State Administration.</p>
        
        <p>Your account has been successfully created for the Online Oral Examination process related to the issuance of your Certificate of Competency (CoC).</p>
        
        ${otpCode ? `
        <div style="background-color:#f1f5f9; padding:15px; border-radius:8px; margin:20px 0; text-align:center;">
          <span style="font-size:14px; color:#64748b; display:block; margin-bottom:5px;">Your Verification OTP</span>
          <strong style="font-size:24px; color:#2563eb; letter-spacing:2px;">${otpCode}</strong>
        </div>` : ''}

        <p>You may now log in to the platform using your registered email credentials and proceed with the next steps of your application.</p>
        
        <h3>Platform Features Include:</h3>
        <ul>
          <li>Document upload and verification</li>
          <li>Pre-Online oral examination assessment test access</li>
          <li>Online oral examination scheduling</li>
          <li>Examination notifications and results tracking</li>
          <li>Issue CoC by the Flag State Administration</li>
        </ul>
        
        <p>If you require assistance, please contact our support team.</p>
        <br/>
        <p>Kind regards,<br/><strong>Sea Verifier IQ Support Team</strong></p>
      </div>
    `
  };
};

export const verificationSuccessEmailTemplate = (full_name) => {
  return {
    subject: 'Sea Verifier IQ Account Verified Successfully',
    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;line-height:1.7;color:#334155;">
        <h2 style="color:#0f172a;">Account Verification Successful</h2>
        
        <p>Dear <strong>${full_name}</strong>,</p>
        
        <p>We are pleased to inform you that your Sea Verifier IQ account has been successfully verified.</p>
        
        <p>You may now proceed with submitting your required documents for assessment and eligibility review under the Belize Flag State Administration Online Oral Examination process.</p>
        
        <h3>Please ensure that all uploaded documents are:</h3>
        <ul>
          <li>Valid and legible</li>
          <li>Current and unexpired</li>
          <li>Uploaded in the prescribed format</li>
        </ul>
        
        <p>To access your dashboard, please log in to the platform.</p>
        <br/>
        <p>Kind regards,<br/><strong>Sea Verifier IQ Verification Team</strong></p>
      </div>
    `
  };
};

export const documentApprovalEmailTemplate = (full_name) => {
  return {
    subject: 'Documents Successfully Verified',
    html:  `
    <p>Dear <strong>${full_name}</strong>,</p>

    <p>
      We are pleased to inform you that your submitted documents
      have been successfully verified by the administration team.
    </p>

    <p>
      Your application has now progressed to the next stage
      of the Online Oral Examination process
      under the Belize Flag State Administration.
    </p>

    <p>
      You can now complete your online Pre-Orals Assessment Examination.
    </p>

    <p>
      Thank you for your cooperation.
    </p>

    <p>
      Kind regards,<br/>
      <strong>Sea Verifier IQ Administration Team</strong>
    </p>
  `
           
    }
};

export const documentRejectionEmailTemplate = (full_name, adminNote) => {
  return {
    subject: 'Action Required – Document Submission Incomplete/Rejected',
    html:  `
    <p>Dear <strong>${full_name}</strong>,</p>

    <p>
      Following the review of your submitted documents,
      we regret to inform you that certain documents
      could not be approved due to the following reason(s):
    </p>

    <div style="background:#fef2f2;padding:15px;border-radius:8px;">
      ${adminNote}
    </div>

    <p>
      You are requested to review and re-upload
      the corrected documents through the Sea Verifier IQ platform.
    </p>

    <ul>
      <li>Documents are clear and readable</li>
      <li>All pages are uploaded</li>
      <li>Certificates are valid and not expired</li>
    </ul>

    <p>
      Failure to resubmit documents may delay your examination process.
    </p>

    <p>
      Kind regards,<br/>
      <strong>Sea Verifier IQ Administration Team</strong>
    </p>
  `
  }
}

export const documentResubmissionEmailTemplate = (user) => {
  return {
    subject: 'Corrected Document Reuploaded By Seafarer',
    html:  `
    <p>Dear <strong>${user.full_name}</strong>,</p>

    <p>
      This is to confirm that your revised documents
      have been successfully resubmitted through
      the Sea Verifier IQ platform.
    </p>

    <p>
      Our administration team will review the updated documents
      and notify you once verification is completed.
    </p>

    <p>
      Thank you for your prompt action and cooperation.
    </p>

    <p>
      Kind regards,<br/>
      <strong>Sea Verifier IQ Support Team</strong>
    </p>
  `
  }
}

export const preOralsResultPassedEmailTemplate = (user) => {
  return {
    subject: 'Pre-Orals Test Result - Passed Successfully',
    html: `
            <p>Dear <strong>${user.full_name}</strong>,</p>

            <p>Congratulations!</p>

            <p>
              You have successfully passed the Pre-orals assessment.
            </p>

            <p>
              You are now eligible to proceed to the
              Online Oral Examination scheduling stage.
            </p>

            <p>
              Kind regards,<br/>
              <strong>Sea Verifier IQ Examination Team</strong>
            </p>
          `
  }
}

export const preOralsResultFailedEmailTemplate = (user) => {
  return {
    subject: 'Pre-Orals Test Result - Reattempt Required',
    html: `
            <p>Dear <strong>${user.full_name}</strong>,</p>

            <p>
              You have not achieved the qualifying score required
              to proceed further at this stage.
            </p>

            <p>
              Please review preparation materials and attempt again.
            </p>

            <p>
              Kind regards,<br/>
              <strong>Sea Verifier IQ Examination Team</strong>
            </p>
          `
  }
}
 
// Seaferer by Admin
export const oralExamConformationEmailTemplate = (candidate, examiner) => {
  return {
      subject: 'Online Oral Examination Slot Confirmation',
      html:  `
      <p>Dear <strong>${candidate.full_name}</strong>,</p>
      <p>
        This email confirms your Online Oral Examination schedule under the Belize Flag State Administration.
      </p>
      <p><strong>Date:</strong> ${candidate.appointment_date}</p>
      <p><strong>Time:</strong> ${candidate.appointment_time}</p>
      <p><strong>Assigned Examiner:</strong> ${examiner.full_name}</p>
      <p>
        Please login 5 minutes before scheduled time.
      </p>
      <p>
        Kind regards,<br/>
        <strong>Sea Verifier IQ Scheduling Team</strong>
      </p>
      <ul>
        <li>Ensure a stable internet connection and a quiet environment.</li>
        <li>Have a valid government-issued ID and your approved documents ready for verification.</li>
        <li>Functional webcam and microphone </li>
      </ul>
      <p>view the document carefully and retain a copy for your records.
        Congratulations and thank you for completing the process through the Sea Verifier IQ platform.
      <p>
        Kind regards,<br/>
        <strong>Sea Verifier IQ Administration TeamWe wish you success in your examination.</strong>
      </p>
      <p>
        Kind regards,<br/>
        <strong>Sea Verifier IQ Scheduling Team</strong>
      </p>
    `
  }
}

// Examiner by Admin
export const oralExamAllotmentEmailTemplate = (candidate, examiner) => {
  return {
      subject: `New Oral Examination Assigned`,
      html: 
      `
        <h2>New Examination Assignment</h2>

        <p>Hello <strong>${examiner.full_name}</strong>,</p>

        <p>
          A new oral examination has been assigned to you.
        </p>

        <div style="background:#f1f5f9;padding:15px;border-radius:8px;margin-top:20px;">

          <p><strong>Candidate:</strong> ${candidate.full_name}</p>

          <p><strong>Candidate Email:</strong> ${candidate.email}</p>

          <p><strong>Exam Date:</strong> ${candidate.appointment_date}</p>

          <p><strong>Exam Time:</strong> ${candidate.appointment_time}</p>

        </div>

        <p style="margin-top:20px;">
          Please login to the examiner dashboard
          for further examination instructions.
        </p>

        <p style="margin-top:25px;">
          Regards,<br/>
          <strong>SeaVerifyIQ Operations Team</strong>
        </p>
      `
  }
}

export const oralExamResultPassedEmailTemplate = (candidate, remarks) => {
  return {
    subject: `Online Oral Examination Result - Passed`,
    html:  `
      <h2>Online Oral Examination Result - Passed</h2>

      <p>
        Dear <strong>${candidate.full_name}</strong>,
      </p>

      <p>
        Congratulations!
      </p>

      <p>
        We are pleased to inform you that you have successfully passed the
        Online Oral Examination conducted through the Sea Verifier IQ platform
        under the Belize Flag State Administration.
      </p>

      <p>
        Your application will now proceed towards final eligibility processing
        and issuance procedures for your Certificate of Competency.
      </p>

      <p>
        Further updates will be communicated to you shortly.
      </p>

      <div style="background:#f8fafc;padding:15px;border-radius:8px;margin-top:20px;">
        <p><strong>Result:</strong> Passed</p>
        <p><strong>Examiner Remarks:</strong></p>
        <p>${remarks}</p>
      </div>

      <p style="margin-top:25px;">
        Kind regards,<br/>
        <strong>Sea Verifier IQ Examination Board</strong>
      </p>
        `
  }
}

export const oralExamResultFailedEmailTemplate = (candidate, remarks) => {
  return {
    subject: `Online Oral Examination Result - Failed`,
    html: `
      <h2>Online Oral Examination Result - Unsuccessful</h2>

      <p>
        Dear <strong>${candidate.full_name}</strong>,
      </p>

      <p>
        Thank you for attending the Online Oral Examination conducted through
        the Sea Verifier IQ platform.
      </p>

      <p>
        After evaluation by the examiner, we regret to inform you that you were
        unsuccessful in this assessment attempt.
      </p>

      <p>
        You are required to re-book your oral assessment.
      </p>

      <div style="background:#fef2f2;padding:15px;border-radius:8px;margin-top:20px;">

        <p><strong>Result:</strong> Failed</p>

        <p><strong>Examiner Remarks:</strong></p>

        <p>${remarks}</p>

      </div>

      <p style="margin-top:20px;">
        We encourage you to continue your preparation and wish you success in
        your future attempts.
      </p>

      <p style="margin-top:25px;">
        Kind regards,<br/>
        <strong>Sea Verifier IQ Examination Board</strong>
      </p>
    `
  }
}

export const authorityNotificationEmailTemplate = (examData, examId) => {
  return {
    subject: `ACTION REQUIRED: Endorsement Letter Ready for Approval - Case #EXM-${examId}`,
    html: `
        <div style="font-family: sans-serif; padding: 20px; color: #334155; line-height: 1.6;">
          <h2 style="color: #2563eb; margin-bottom: 5px;">Solent Maritime Group</h2>
          <span style="font-size: 12px; color: #64748b; font-family: monospace; display: block; margin-bottom: 20px;">
            SYSTEM AUTOMATION DISPATCH • DATE: ${new Date().toLocaleDateString('en-GB')}
          </span>
          
          <p>Hello Flag State Administration Desk,</p>
          
          <p>
            An application file has passed all internal administrative audits, completed mock training gates, 
            and has been <strong>successfully signed off by the Chief Examiner</strong>.
          </p>

          <div style="background: #f8fafc; padding: 18px; border-left: 4px solid #2563eb; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0;"><strong>Candidate Name:</strong> ${examData.candidateName}</p>
            <p style="margin: 0 0 8px 0;"><strong>Registration Email:</strong> ${examData.candidateEmail}</p>
            <p style="margin: 0 0 8px 0;"><strong>Target Qualification Tier:</strong> ${examData.rank}</p>
            <p style="margin: 0;"><strong>Internal Assessment Code:</strong> #EXM-${examId}</p>
          </div>

          <p>
            This profile has received final clearance from the Admin Desk and is now queued inside your authority dashboard terminal awaiting final verification seal generation.
          </p>

          <p style="margin-top: 30px; font-size: 13px; color: #94a3b8;">
            Regards,<br/>
            <strong>SeaVerifyIQ Automated Dispatch Engine</strong><br/>
            Solent Maritime Ltd Operations Team
          </p>
        </div>
      `
  }
}

export const seafererNotificationEmailTemplate = (examData) => {
  return {
    subject: `Eligibility Letter - Certificate of Competency`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #334155; line-height: 1.6; max-width: 600px;">
        <p style="margin-bottom: 20px;">Dear <strong>${examData.candidateName}</strong>,</p>
        
        <p style="margin-bottom: 16px;">
          We are pleased to inform you that your Eligibility Letter has been successfully issued under the Belize Flag State Administration process for the issuance of your Certificate of Competency.
        </p>
        
        <p style="margin-bottom: 16px;">
          The eligibility document is attached to this email for your reference and further action. Please review the attached Eligibility Letter carefully and retain a copy for your records.
        </p>
        
        <p style="margin-bottom: 24px;">
          Congratulations and thank you for completing the process through the <strong>SeaVerifyIQ</strong> platform.
        </p>
        
        <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; pt-3;">
          <p style="margin: 0; color: #64748b; font-size: 14px;">Kind regards,</p>
          <p style="margin: 4px 0 0 0; font-weight: bold; color: #0f172a;">SeaVerifyIQ Administration Team</p>
          <p style="margin: 2px 0 0 0; font-size: 12px; color: #94a3b8;">Solent Maritime Group</p>
        </div>
      </div>
    `
  };
};

export const cocIssuanceEmailTemplate = (candidate, category, referenceNumber) => {
  return {
    subject: `Certificate of Competency - ${referenceNumber}`,
    html: `
      <div style="font-family: sans-serif; padding: 24px; color: #334155; line-height: 1.6; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; margin: 0 auto;">
        <h2 style="color: #1e3a8a; margin-top: 0; border-bottom: 2px solid #eff6ff; padding-bottom: 12px; font-size: 22px;">
          Solent Maritime Group
        </h2>
        
        <p style="margin-bottom: 18px; font-size: 15px; color: #0f172a;">
          Dear <strong>${candidate.full_name}</strong>,
        </p>
        
        <p style="margin-bottom: 16px; font-size: 14.5px; color: #1e293b; font-weight: 500;">
          <strong>Congratulations!</strong>
        </p>
        
        <p style="margin-bottom: 16px; font-size: 14px; text-align: justify; color: #334155;">
          We are exceptionally proud to inform you that your official <strong>Certificate of Competency</strong> for 
          <span style="color: #2563eb; font-weight: bold;">${category}</span> has been successfully approved, generated, 
          and officially signed under the authority of the <strong>Belize Flag State Administration</strong> process logs pipeline.
        </p>
        
        <p style="margin-bottom: 18px; font-size: 14px; text-align: justify; color: #334155;">
          The formal secure credential document file has been safely attached to this email communication for your immediate download, digital tracking, and operational use. Please review the contents carefully and retain an archive file copy for your personal shipping records.
        </p>
        
        <p style="margin-bottom: 24px; font-size: 14px; color: #334155;">
          Congratulations once again on achieving this stellar milestone career qualification, and we wish you fair winds and calm seas in all your future voyages.
        </p>
        
        <div style="margin-top: 32px; border-top: 1px solid #f1f5f9; padding-top: 16px; font-size: 13.5px;">
          <p style="margin: 0; color: #64748b;">Kind regards,</p>
          <p style="margin: 4px 0 2px 0; font-weight: bold; color: #0f172a;">SeaVerifyIQ - Super Administration Team</p>
          <p style="margin: 0; color: #1e3a8a; font-weight: 500; font-size: 12.5px;">Flag State Administration, Belize</p>
        </div>
      </div>
    `
  };
};

export const otpVerificationEmailTemplate = (full_name, otpCode) => {
  return {
    subject: 'Sea Verifier IQ Email Verification OTP',
    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;line-height:1.7;color:#334155;">
        
        <h2 style="color:#0f172a;">
          Email Verification Required
        </h2>

        <p>Dear <strong>${full_name}</strong>,</p>

        <p>
          Thank you for starting your registration process on Sea Verifier IQ.
        </p>

        <p>
          Please use the OTP below to verify your email address and continue your account creation process.
        </p>

        <div style="
          background:#f1f5f9;
          padding:20px;
          border-radius:10px;
          text-align:center;
          margin:25px 0;
        ">
          <span style="
            font-size:34px;
            font-weight:bold;
            letter-spacing:8px;
            color:#0f172a;
          ">
            ${otpCode}
          </span>
        </div>

        <p>
          This OTP will expire in 10 minutes.
        </p>

        <p>
          If you did not request this verification, please ignore this email.
        </p>

        <br/>

        <p>
          Kind regards,<br/>
          <strong>Sea Verifier IQ Support Team</strong>
        </p>

      </div>
    `
  };
};

export const documentReviewSummaryTemplate = (
  full_name,
  documents
) => {

  const rows = documents.map(doc => `
    <tr>
      <td>${doc.asset_type}</td>
      <td>${doc.status}</td>
      <td>${doc.admin_note || '-'}</td>
    </tr>
  `).join('');

  return {
    subject: 'Document Review Summary',

    html: `
      <p>Dear <strong>${full_name}</strong>,</p>

      <p>
        Your submitted documents have been reviewed by
        the administration team.
      </p>

      <table
        border="1"
        cellpadding="8"
        cellspacing="0"
        style="
          border-collapse: collapse;
          width: 100%;
          margin-top: 15px;
        "
      >
        <thead>
          <tr style="background:#f5f5f5;">
            <th>Document</th>
            <th>Status</th>
            <th>Admin Remark</th>
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>
      </table>

      <br/>

      <p>
        Please review the remarks above and take any
        necessary action if required.
      </p>

      <p>
        Kind regards,<br/>
        <strong>Sea Verify IQ Administration Team</strong>
      </p>
    `
  };
};