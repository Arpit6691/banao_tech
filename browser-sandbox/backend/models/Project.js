const mongoose = require('mongoose');

const FileItemSchema = new mongoose.Schema({
  content: {
    type: String,
    default: ''
  },
  isFolder: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  template: {
    type: String,
    default: 'javascript', // e.g., 'javascript', 'react', 'html', 'express'
  },
  files: {
    type: Map,
    of: FileItemSchema,
    default: {}
  },
  dependencies: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Project', ProjectSchema);
