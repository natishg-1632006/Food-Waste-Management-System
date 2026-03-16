const mongoose = require('mongoose');

const pickupRequestSchema = new mongoose.Schema({
  foodPost: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodPost', required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'collected'], 
    default: 'pending' 
  },
  pickupTime: { type: Date },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('PickupRequest', pickupRequestSchema);