require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'RadarAI API is running',
    docs: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      submitTool: 'POST /api/tools',
      upvote: 'POST /api/tools/:id/upvote',
      recent: 'GET /api/tools/recent',
      popular: 'GET /api/tools/popular',
      related: 'GET /api/tools/:id/related',
    },
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tools', require('./routes/tools'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 RadarAI API running on http://localhost:${PORT}`);
});