import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [100, 'Project name cannot be more than 100 characters']
  },
  dbType: {
    type: String,
    required: [true, 'Database type is required'],
    enum: ['postgres', 'neondb', 'mongodb', 'supabase', 'firebase'],
    lowercase: true
  },
  config: {
    type: mongoose.Schema.Types.Mixed,
    required: [true, 'Database configuration is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  connectionId: {
    type: String,
    default: null
  },
  publicAPIs: [{
    name: {
      type: String,
      required: true
    },
    apiKey: {
      type: String,
      required: true
    },
    permissions: [{
      type: String,
      enum: ['read', 'write', 'delete']
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'connected', 'error', 'disconnected'],
    default: 'pending'
  },
  lastConnected: {
    type: Date,
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
projectSchema.index({ userId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ createdAt: -1 });
projectSchema.index({ name: 1, userId: 1 }, { unique: true }); // Unique project names per user

// Virtual for connection status
projectSchema.virtual('isConnected').get(function() {
  return this.status === 'connected';
});

// Method to update connection status
projectSchema.methods.updateConnectionStatus = function(status, errorMessage = null) {
  this.status = status;
  if (errorMessage) {
    this.errorMessage = errorMessage;
  }
  if (status === 'connected') {
    this.lastConnected = new Date();
    this.errorMessage = null;
  }
  return this.save();
};

// Method to add public API
projectSchema.methods.addPublicAPI = function(name, permissions = ['read']) {
  const apiKey = require('crypto').randomBytes(32).toString('hex');
  this.publicAPIs.push({
    name,
    apiKey,
    permissions
  });
  return this.save();
};

// Method to remove public API
projectSchema.methods.removePublicAPI = function(apiKey) {
  this.publicAPIs = this.publicAPIs.filter(api => api.apiKey !== apiKey);
  return this.save();
};

// Static method to find projects by user
projectSchema.statics.findByUser = function(userId) {
  return this.find({ userId, isActive: true }).sort({ createdAt: -1 });
};

// Static method to find project by user and name
projectSchema.statics.findByUserAndName = function(userId, name) {
  return this.findOne({ userId, name, isActive: true });
};

export default mongoose.model('Project', projectSchema);
