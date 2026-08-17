const mongoose = require('mongoose');

/**
 * An Upvote records that a specific user upvoted a specific tool.
 * The compound unique index guarantees one upvote per user per tool.
 */
const upvoteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tool: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tool',
      required: true,
    },
  },
  { timestamps: true }
);

// One user can upvote a tool only once
upvoteSchema.index({ user: 1, tool: 1 }, { unique: true });

module.exports = mongoose.model('Upvote', upvoteSchema);