require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const seafarerRoutes = require('./routes/seafarerRoutes');
const adminRoutes = require('./routes/adminRoutes');
const examinerRoutes = require('./routes/examinerRoutes');
const superadminRoutes = require('./routes/superadminRoutes');
const authorityRoutes = require('./routes/authorityRoutes');
const webhookRouter = require('./routes/webhookRouter');

const app = express();

// 1. Initialize Global CORS Layer
app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

// 🚀 CRITICAL CORRECTION: If it's a Stripe webhook, intercept and parse it as a RAW BUFFER.
// Otherwise, treat it as normal standard application JSON data.
app.use((req, res, next) => {
  if (req.originalUrl === '/stripe-webhook') {
    express.raw({ type: 'application/json' })(req, res, next);
  } else {
    express.json()(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));

// 2. Mount Webhook Router safely at root level
app.use('/', webhookRouter);

// Serve static storage directories
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Standard API Routers
app.use('/api/auth', authRoutes);
app.use('/api/seafarer', seafarerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/examiner', examinerRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/authority', authorityRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});