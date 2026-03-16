const mongoose = require('mongoose');

const foodPostSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodName: { type: String, required: true },
  description: { type: String, required: true },
  quantity: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  location: {
    address: { type: String, required: true },
    coordinates: [Number]
  },
  status: { 
    type: String, 
    enum: ['available', 'requested', 'collected', 'expired', 'biogas'], 
    default: 'available' 
  },
  foodType: { type: String, required: true },
  images: [String],
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

foodPostSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('FoodPost', foodPostSchema);