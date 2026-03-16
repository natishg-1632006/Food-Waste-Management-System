const mongoose = require('mongoose');

const biogasCollectionSchema = new mongoose.Schema({
  foodPost: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodPost', required: true },
  foodName: { type: String, required: true },
  foodType: { type: String, required: true },
  quantity: { type: String, required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiredAt: { type: Date, required: true },
  processingStatus: { 
    type: String, 
    enum: ['pending', 'processing', 'completed'], 
    default: 'pending' 
  },
  biogasYield: { type: Number }, // Expected biogas production in cubic meters
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('BiogasCollection', biogasCollectionSchema);