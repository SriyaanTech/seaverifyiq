// const express = require('express');
// const router = express.Router();
// const pool = require('../config/db');
// const stripe = require('stripe')(process.env.STRIPE_TEST_SECRET_KEY);
// const { dispatchSystemAlertEmail } = require('../utils/emailService');

// router.post('/stripe-webhook', async (req, res) => {
//   const sig = req.headers['stripe-signature'];
//   let event;

//   try {
//     const bufferData = req.rawBody || req.body;
//     event = stripe.webhooks.constructEvent(bufferData, sig, process.env.STRIPE_WEBHOOK_SECRET);
//   } catch (err) {
//     console.error(`❌ Webhook Cryptographic Match Failure: ${err.message}`);
//     return res.status(400).send(`Webhook Signature Verification Error: ${err.message}`);
//   }

//   if (event.type === 'checkout.session.completed') {
//     const session = event.data.object;
//     const candidateId = session.metadata?.candidateId;
//     const paymentIntentId = session.payment_intent;
//     const amountPaid = (session.amount_total / 100).toFixed(2);

//     if (candidateId) {
//       const connection = await pool.getConnection();
//       try {
//         await connection.beginTransaction();

//         // 1. Audit log transaction index insert
//         await connection.query(
//           `INSERT INTO payments (user_id, payment_id, amount, status, created_at) VALUES (?, ?, ?, 'Approved', CURRENT_TIMESTAMP)`,
//           [candidateId, paymentIntentId, amountPaid]
//         );

//         // 2. Finalize application statuses from 'Pending Payment' to 'Pending' Admin checks
//         await connection.query(`UPDATE seafarer_profiles SET payment_id = ? WHERE user_id = ?`, [paymentIntentId, candidateId]);
//         await connection.query(`UPDATE seafarer_assets SET status = 'Pending' WHERE user_id = ? AND status = 'Pending Payment'`, [candidateId]);

//         const [userRows] = await connection.query(`SELECT email, full_name FROM users WHERE id = ? LIMIT 1`, [candidateId]);
//         const [profileRows] = await connection.query(`SELECT cert_type FROM seafarer_profiles WHERE user_id = ? LIMIT 1`, [candidateId]);
        
//         await connection.commit();
//         console.log(`✅ [Webhook Success]: Application locked onto tracking hash -> ${paymentIntentId}`);

//         // 3. Fire automated background dispatch emails out
//         const userEmail = userRows[0]?.email;
//         if (userEmail) {
//           await dispatchSystemAlertEmail(userEmail, 'SeaVerifyIQ Application Successfully Submitted', `
//             <h3>Submission Received</h3>
//             <p>Hello <strong>${userRows[0].full_name}</strong>,</p>
//             <p>Your application and processing fee have been locked onto our registry tracking systems.</p>
//             <p><strong>Tracking Token ID:</strong> ${paymentIntentId}</p>
//             <p><strong>Certified Capacity Rank:</strong> ${profileRows[0]?.cert_type || 'N/A'}</p>
//           `);
//         }
//       } catch (dbErr) {
//         await connection.rollback();
//         console.error('Database Ingestion Drop:', dbErr);
//         return res.status(500).send('Database processing error.');
//       } finally {
//         connection.release();
//       }
//     }
//   }

//   res.status(200).json({ received: true });
// });

// module.exports = router;



const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const stripe = require('stripe')(process.env.STRIPE_TEST_SECRET_KEY);
const { dispatchSystemAlertEmail } = require('../utils/emailService');

router.post('/stripe-webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    const bufferData = req.rawBody || req.body;
    event = stripe.webhooks.constructEvent(bufferData, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`❌ Webhook Cryptographic Match Failure: ${err.message}`);
    return res.status(400).send(`Webhook Signature Verification Error: ${err.message}`);
  }

  // Handle the upfront completed checkout session event asynchronously
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    
    // Extract metadata strings passed during upfront session initialization handler
    const candidateId = session.metadata?.candidateId;
    const rank = session.metadata?.rank;
    const paymentIntentId = session.payment_intent;
    const amountPaid = (session.amount_total / 100).toFixed(2);

    if (candidateId) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // 1. Audit log transaction index insert into payments ledger
        await connection.query(
          `INSERT INTO payments (user_id, payment_id, amount, status, created_at) VALUES (?, ?, ?, 'Approved', CURRENT_TIMESTAMP)`,
          [candidateId, paymentIntentId, amountPaid]
        );

        // 2. 🚀 UPFRONT FLOW FIX: Provision a barebones profile record containing the pre-selected rank
        // This ensures the gatekeeper check passes instantly when they are routed to the document form page
        const provisionProfileQuery = `
          INSERT INTO seafarer_profiles 
            (user_id, payment_id, cert_type, sex, smart_funding) 
          VALUES (?, ?, ?, 'Male', 'No')
          ON DUPLICATE KEY UPDATE 
            payment_id = ?, 
            cert_type = ?
        `;

        // Execute it with the exact matching parameters array:
        await connection.query(provisionProfileQuery, [
          candidateId, 
          paymentIntentId, 
          rank, 
          paymentIntentId, 
          rank
        ]);

        // 3. Extract user contact info parameters to deploy the initial transactional receipt notification
        const [userRows] = await connection.query(
          `SELECT email, full_name FROM users WHERE id = ? LIMIT 1`, 
          [candidateId]
        );
        
        await connection.commit();
        console.log(`✅ [Stripe Webhook Success]: Upfront payment authorized & shell profile built for User #${candidateId}`);

        // 4. Fire automated background dispatch emails out
        const userEmail = userRows[0]?.email;
        const fullName = userRows[0]?.full_name || 'Seafarer Member';
        
        if (userEmail) {
          await dispatchSystemAlertEmail(
            userEmail, 
            'SeaVerifyIQ Upfront Payment Received — Document Portal Unlocked', 
            `
              <h3>Payment Captured Successfully</h3>
              <p>Hello <strong>${fullName}</strong>,</p>
              <p>Your processing fee for the flag state endorsement has been safely cleared through Stripe secure systems.</p>
              <div style="background:#f8fafc;padding:15px;border-radius:8px;margin-top:20px;border:1px solid #e2e8f0;">
                <p style="margin:4px 0;"><strong>Transaction Reference:</strong> ${paymentIntentId}</p>
                <p style="margin:4px 0;"><strong>Amount Paid:</strong> $${amountPaid}</p>
                <p style="margin:4px 0;"><strong>Selected Endorsement Capacity Tier:</strong> ${rank}</p>
              </div>
              <p style="margin-top:20px;">
                Your application portal has been unlocked. Please return to the platform to upload your technical sea logs and mandatory files checklists.
              </p>
            `
          );
        }
      } catch (dbErr) {
        await connection.rollback();
        console.error('❌ Database Ingestion Drop during upfront processing:', dbErr);
        return res.status(500).send('Database processing error.');
      } finally {
        connection.release();
      }
    }
  }

  // Return a clean 200 response immediately to let Stripe know the event was securely captured
  res.status(200).json({ received: true });
});

module.exports = router;