const nodemailer = require('nodemailer');

const emailTransportPipeline = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true', 
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS  
  }
});

/**
 * Reusable Dispatch System Notification Worker Node
 * @param {Array|String} recipients - Single target string address or array combination of emails
 * @param {String} subjectLine - Main clear communication alert header banner text
 * @param {String} HTMLTemplateBody - Formatted email markup layout content structural lines
 * @param {Array} attachments - Optional array of file attachment objects containing filename and path keys
 */
// FIX 1: Added 'attachments = []' parameter to accept the attachment array from your controller
const dispatchSystemAlertEmail = async (recipients, subjectLine, HTMLTemplateBody, attachments = []) => {
  try {
    const trackingConfigurationOptions = {
      from: `"SeaVerifyIQ System Portal" <${process.env.EMAIL_USER}>`,
      to: Array.isArray(recipients) ? recipients.join(', ') : recipients,
      subject: subjectLine,
      // FIX 2: Bind the incoming attachments array smoothly onto Nodemailer's mail options layout
      attachments: attachments,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
          <div style="background-color: #0f172a; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 700;">SeaVerifyIQ System Alert</h2>
          </div>
          <div style="padding: 24px; background-color: #ffffff; border-radius: 0 0 8px 8px; line-height: 1.6;">
            ${HTMLTemplateBody}
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
            <p style="font-size: 12px; color: #64748b; margin: 0; text-align: center;">
              This is an automated statutory platform operational dispatch notification tracking log block from SeaVerifyIQ. Please do not reply directly to this thread box.
            </p>
          </div>
        </div>
      `
    };

    const trackingLogsReceipt = await emailTransportPipeline.sendMail(trackingConfigurationOptions);
    console.log(`[Email Pipeline] Dispatched successfully! Message ID marker: ${trackingLogsReceipt.messageId}`);
    return true;
  } catch (error) {
    console.error('[Email Pipeline Error] Critical disruption delivering SMTP mail package:', error);
    return false; 
  }
};

module.exports = { dispatchSystemAlertEmail };