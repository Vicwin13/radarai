const mongoose = require('mongoose');

const toolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tool name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: [
        'Writing',
        'Image Generation',
        'Video',
        'Audio & Music',
        'Coding',
        'Chatbots',
        'Productivity',
        'Marketing',
        'Data & Analytics',
        'Design',
      ],
    },
    link: {
      type: String,
      required: [true, 'Tool link is required'],
      trim: true,
      match: [/^https?:\/\/\S+$/, 'Link must be a valid URL starting with http:// or https://'],
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    upvoteCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true } // gives createdAt + updatedAt automatically
);

module.exports = mongoose.model('Tool', toolSchema);