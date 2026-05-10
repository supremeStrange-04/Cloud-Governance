const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  requesterName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  department: { type: String, required: true },
  cloudProvider: { type: String, enum: ['AWS', 'Azure'], default: '' },
  serviceName: { type: String, trim: true, default: '' },
  resourceType: { type: String, required: true, enum: ['Compute VM', 'Storage', 'Database', 'Network'] },
  purpose: { type: String, required: true },
  environment: { type: String, required: true, enum: ['Dev', 'Test', 'Production'] },
  duration: { type: Number, required: true, min: 1 },
  usageEstimate: { type: Number, required: true, min: 1, max: 100 },
  accessJustification: { type: String, required: true },
  estimatedCost: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'Approved', 'Active', 'Expired', 'Closed', 'Rejected', 'Withdrawn'],
    default: 'Submitted',
  },
  reviewerComment: { type: String, default: '' },
  owner: { type: String, default: '' },
  requesterRole: { type: String, enum: ['user', 'manager', 'senior'], default: 'user' },
  costCategory: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
  expiryDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Request', requestSchema);