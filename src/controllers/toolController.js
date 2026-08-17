const Tool = require('../models/Tool');
const Upvote = require('../models/Upvote');

/**
 * @route   POST /api/tools
 * @desc    Submit a new AI tool (authenticated users only)
 * @access  Private
 */
const submitTool = async (req, res) => {
  try {
    const { name, description, category, link } = req.body;

    if (!name || !description || !category || !link) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, category and link',
      });
    }

    const existingTool = await Tool.findOne({ name });
    if (existingTool) {
      return res.status(409).json({
        success: false,
        message: 'A tool with this name already exists',
      });
    }

    const tool = await Tool.create({
      name,
      description,
      category,
      link,
      submittedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Tool submitted successfully',
      data: tool,
    });
  } catch (error) {
    console.error('Submit tool error:', error);

    // Mongoose validation errors (bad category, invalid link format, etc.)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }

    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   POST /api/tools/:id/upvote
 * @desc    Upvote a tool (one vote per user, idempotent)
 * @access  Private
 */
const upvoteTool = async (req, res) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return res.status(404).json({ success: false, message: 'Tool not found' });
    }

    // Check if this user already upvoted this tool
    const existingVote = await Upvote.findOne({
      user: req.user._id,
      tool: tool._id,
    });

    if (existingVote) {
      return res.status(200).json({
        success: true,
        message: 'You have already upvoted this tool',
        data: { toolId: tool._id, upvoteCount: tool.upvoteCount, alreadyVoted: true },
      });
    }

    // Record the vote and increment the counter atomically
    await Upvote.create({ user: req.user._id, tool: tool._id });
    const updatedTool = await Tool.findByIdAndUpdate(
      tool._id,
      { $inc: { upvoteCount: 1 } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Tool upvoted successfully',
      data: { toolId: updatedTool._id, upvoteCount: updatedTool.upvoteCount, alreadyVoted: false },
    });
  } catch (error) {
    console.error('Upvote error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/tools/recent
 * @desc    Get the most recently added tools
 * @access  Public
 */
const getRecentTools = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const tools = await Tool.find()
      .sort({ createdAt: -1 }) // newest first
      .limit(limit)
      .populate('submittedBy', 'name');

    res.status(200).json({
      success: true,
      count: tools.length,
      data: tools,
    });
  } catch (error) {
    console.error('Recent tools error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/tools/popular
 * @desc    Get the most popular tools (highest upvote count)
 * @access  Public
 */
const getPopularTools = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const tools = await Tool.find()
      .sort({ upvoteCount: -1, createdAt: -1 }) // most upvotes first, ties broken by recency
      .limit(limit)
      .populate('submittedBy', 'name');

    res.status(200).json({
      success: true,
      count: tools.length,
      data: tools,
    });
  } catch (error) {
    console.error('Popular tools error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @route   GET /api/tools/:id/related
 * @desc    Get tools related to a specific tool.
 *          Design decision: "related" = tools in the SAME CATEGORY,
 *          ranked by popularity (upvotes), excluding the tool itself.
 * @access  Public
 */
const getRelatedTools = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return res.status(404).json({ success: false, message: 'Tool not found' });
    }

    const relatedTools = await Tool.find({
      _id: { $ne: tool._id }, // exclude the tool itself
      category: tool.category, // same category = related
    })
      .sort({ upvoteCount: -1 }) // most popular relatives first
      .limit(limit)
      .populate('submittedBy', 'name');

    res.status(200).json({
      success: true,
      count: relatedTools.length,
      data: {
        tool: { id: tool._id, name: tool.name, category: tool.category },
        relatedTools,
      },
    });
  } catch (error) {
    console.error('Related tools error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { submitTool, upvoteTool, getRecentTools, getPopularTools, getRelatedTools };