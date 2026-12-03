const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generates an official Certificate of Competency PDF document for the Flag State Administration.
 * @param {Object} data - Contains referenceNumber, candidateName, category, and passportNo
 * @returns {Promise<string>} - Resolves with the absolute system file path where the PDF is written
 */
const generateCoCPDFDocument = (data) => {
  return new Promise((resolve, reject) => {
    try {
      const { referenceNumber, candidateName, category, passportNo } = data;

      // Absolute path destination inside server storage partitions
      const outputDir = path.join(__dirname, '..', 'uploads', 'certificates');
      
      // Ensure folder branches exist cleanly before building write-streams
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const fileName = `${referenceNumber}.pdf`;
      const finalFilePath = path.join(outputDir, fileName);
      
      // Initialize raw PDF Document instance context wrapper matching standard Letter proportions
      const doc = new PDFDocument({ size: 'LETTER', margins: { top: 50, bottom: 50, left: 50, right: 50 } });
      const writeStream = fs.createWriteStream(finalFilePath);

      doc.pipe(writeStream);

      // ==========================================
      // VISUAL FRAMING & GRAPHIC ACCOMPANIMENTS
      // ==========================================
      
      // Outer Geometric Structural Frame Accent Border
      doc.rect(25, 25, 562, 742)
         .lineWidth(2)
         .stroke('#1e3a8a'); // Royal Navy Hex

      // Inner Filigree Fine Accent Frame line
      doc.rect(30, 30, 552, 732)
         .lineWidth(0.5)
         .stroke('#94a3b8');

      // Top Header Spacer Line
      doc.moveDown(2);

      // ==========================================
      // CERTIFICATE HEADER TEXT DECLARATIONS
      // ==========================================
      doc.fillColor('#1e3a8a')
         .fontSize(26)
         .font('Helvetica-Bold')
         .text('SOLENT MARITIME GROUP', { align: 'center' });

      doc.fillColor('#64748b')
         .fontSize(10)
         .font('Helvetica')
         .text('FLAG STATE ADMINISTRATION OFFICE | BELIZE REGISTRY', { align: 'center', letterSpacing: 1 });

      doc.moveDown(1.5);

      doc.fillColor('#0f172a')
         .fontSize(18)
         .font('Helvetica-Bold')
         .text('CERTIFICATE OF COMPETENCY', { align: 'center' });

      doc.moveDown(0.5);

      // Decorative Ribbon Underline Element Bar Accent
      const centerX = doc.page.width / 2;
      doc.moveTo(centerX - 100, doc.y)
         .lineTo(centerX + 100, doc.y)
         .lineWidth(3)
         .stroke('#2563eb');

      doc.moveDown(2);

      // ==========================================
      // CORE STATEMENT BODY MATRICES
      // ==========================================
      doc.fillColor('#334155')
         .fontSize(12)
         .font('Helvetica-Oblique')
         .text('This is to officially verify, record, and certify that', { align: 'center' });

      doc.moveDown(1);

      // Candidate Prominent Label Name Identification Block
      doc.fillColor('#0f172a')
         .fontSize(24)
         .font('Helvetica-Bold')
         .text(candidateName.toUpperCase(), { align: 'center' });

      doc.moveDown(1);

      doc.fillColor('#334155')
         .fontSize(12)
         .font('Helvetica')
         .text('has successfully demonstrated the mandatory technical capabilities, completed all qualification testing,', { align: 'center' })
         .text('and has been thoroughly assessed by the designated Board of Chief Examiners pursuant to STCW protocols.', { align: 'center' });

      doc.moveDown(1.5);

      doc.fillColor('#64748b')
         .fontSize(11)
         .font('Helvetica-Bold')
         .text('THEREFORE, THE AUTHORITY GRANTS EXPEDIENT ENDORSEMENT FOR THE CAPACITY OF:', { align: 'center' });

      doc.moveDown(1);

      // Official Vetting Qualification Tier Box Block Title Render
      doc.fillColor('#1e3a8a')
         .fontSize(16)
         .font('Helvetica-Bold')
         .text(category, { align: 'center', paragraphGap: 10 });

      doc.moveDown(2);

      // ==========================================
      // DATA SPECIFICATION PARAMS MATRIX TABLET
      // ==========================================
      const dataTableY = doc.y;
      
      doc.lineWidth(1)
         .strokeColor('#e2e8f0')
         .moveTo(75, dataTableY)
         .lineTo(537, dataTableY)
         .stroke();

      doc.moveDown(0.8);
      
      const rowItemY = doc.y;
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#475569');
      doc.text('REGISTRY REF NO:', 75, rowItemY);
      doc.font('Helvetica-Bold').fillColor('#1e293b').text(referenceNumber, 200, rowItemY);

      doc.font('Helvetica-Bold').fillColor('#475569').text('PASSPORT NUMBER:', 340, rowItemY);
      doc.font('Helvetica').fillColor('#1e293b').text(passportNo, 460, rowItemY);

      doc.moveDown(1.2);
      const rowItemY2 = doc.y;
      
      doc.font('Helvetica-Bold').fillColor('#475569').text('DATE OF ISSUANCE:', 75, rowItemY2);
      doc.font('Helvetica').fillColor('#1e293b').text(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), 200, rowItemY2);

      doc.font('Helvetica-Bold').fillColor('#475569').text('VALIDITY TERM:', 340, rowItemY2);
      doc.font('Helvetica-Bold').fillColor('#16a34a').text('5 YEARS FROM ISSUE', 440, rowItemY2);

      doc.moveDown(1.5);
      
      doc.strokeColor('#e2e8f0')
         .moveTo(75, doc.y)
         .lineTo(537, doc.y)
         .stroke();

      // ==========================================
      // SIGNATURE TRACKING FOOTER BLOCK LINES
      // ==========================================
      doc.moveDown(4);
      const footerY = doc.y;

      // Left Column: Super Administration Attestation
      doc.lineWidth(1)
         .strokeColor('#94a3b8')
         .moveTo(75, footerY)
         .lineTo(225, footerY)
         .stroke();
         
      doc.fontSize(9).font('Helvetica').fillColor('#64748b').text('SeaVerifyIQ Verification Desk', 75, footerY + 8);
      doc.fontSize(8).fillColor('#94a3b8').text('Super Administration Seal Active', 75, footerY + 20);

      // Right Column: Flag State Signing Officer Credentials Sign-off Space Marker
      doc.strokeColor('#1e3a8a')
         .moveTo(387, footerY)
         .lineTo(537, footerY)
         .stroke();
         
      doc.fontSize(9).font('Helvetica-Bold').fillColor('#1e293b').text('Commander David Vance', 387, footerY + 8);
      doc.fontSize(8).font('Helvetica').fillColor('#64748b').text('Flag State Administration, Belize', 387, footerY + 20);

      doc.end();

      // Resolve absolute file path once system finishes disk storage operations
      writeStream.on('finish', () => {
        resolve(finalFilePath); // Absolute path string passed back
      });

      writeStream.on('error', (streamErr) => {
        reject(streamErr);
      });

    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generateCoCPDFDocument
};