const stripe = require('stripe')(process.env.STRIPE_TEST_SECRET_KEY);
const pool = require('../config/db');

const createCheckoutSession = async (req, res) => {
  try {
    const { userId, rank } = req.body;

    if (!userId || !rank) {
      return res.status(400).json({ success: false, error: 'User mapping parameters are missing.' });
    }

    const [userRows] = await pool.query('SELECT email FROM users WHERE id = ? LIMIT 1', [userId]);
    if (userRows.length === 0) {
      return res.status(404).json({ success: false, error: 'User entry not located.' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: userRows[0].email,
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Flag State Endorsement Surcharge — ${rank}`,
            description: 'Statutory verification and examination vetting fee.',
          },
          unit_amount: 15000, // $150.00
        },
        quantity: 1,
      }],
      mode: 'payment',
      // Metadata fields are read by your asynchronous Stripe webhook to initialize the row
      metadata: {
        candidateId: userId.toString(),
        rank: rank
      },
      // Points back to your Vite React frontend server links
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-failed`,
    });

    return res.status(200).json({ success: true, stripeCheckoutUrl: session.url });
  } catch (error) {
    console.error('Stripe Portal Loop Disruption:', error);
    return res.status(500).json({ success: false, error: 'Failed processing checkout link parameters.' });
  }
};

module.exports = { createCheckoutSession };