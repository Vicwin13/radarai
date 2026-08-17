const express = require('express');
const { protect } = require('../middleware/auth');
const {
  submitTool,
  upvoteTool,
  getRecentTools,
  getPopularTools,
  getRelatedTools,
} = require('../controllers/toolController');

const router = express.Router();

// Public discovery endpoints
// GET /api/tools/recent - newest tools first
router.get('/recent', getRecentTools);

// GET /api/tools/popular - most upvoted tools first
router.get('/popular', getPopularTools);

// Authenticated endpoints
// POST /api/tools - submit a new tool
router.post('/', protect, submitTool);

// POST /api/tools/:id/upvote - upvote a tool
router.post('/:id/upvote', protect, upvoteTool);

// GET /api/tools/:id/related - tools in the same category
router.get('/:id/related', getRelatedTools);

module.exports = router;