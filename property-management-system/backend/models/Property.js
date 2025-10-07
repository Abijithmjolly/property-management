const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'USA' }
  },
  propertyType: {
    type: String,
    enum: ['residential', 'commercial', 'industrial', 'land'],
    required: true
  },
  serviceCategory: {
    type: String,
    enum: ['sell', 'rent', 'maintain'],
    required: true
  },
  servicePlan: {
    type: String,
    enum: ['platinum', 'gold', 'silver'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'sold', 'rented', 'maintenance'],
    default: 'active'
  },
  additionalServices: [{
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    frequency: { type: String, enum: ['one-time', 'monthly', 'quarterly', 'yearly'], default: 'one-time' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: Date
  }],
  details: {
    bedrooms: Number,
    bathrooms: Number,
    area: Number, // in square feet
    yearBuilt: Number,
    description: String,
    amenities: [String]
  },
  images: [String],
  documents: [{
    name: String,
    url: String,
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
propertySchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Property', propertySchema);
