const express = require('express');
const PickupRequest = require('../models/PickupRequest');
const FoodPost = require('../models/FoodPost');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Create pickup request (NGO and Biogas only)
router.post('/', [auth, authorize('ngo', 'biogas')], async (req, res) => {
  try {
    const { foodPostId, pickupTime, notes } = req.body;

    const foodPost = await FoodPost.findById(foodPostId);
    if (!foodPost) {
      return res.status(400).json({ message: 'Food post not found' });
    }

    // NGOs can only request available food, biogas can only request biogas food
    if (req.user.role === 'ngo' && foodPost.status !== 'available') {
      return res.status(400).json({ message: 'Food post not available' });
    }
    
    if (req.user.role === 'biogas' && foodPost.status !== 'biogas') {
      return res.status(400).json({ message: 'Food post not available for biogas collection' });
    }

    const existingRequest = await PickupRequest.findOne({
      foodPost: foodPostId,
      ngo: req.user._id,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'Request already exists' });
    }

    const pickupRequest = new PickupRequest({
      foodPost: foodPostId,
      ngo: req.user._id,
      restaurant: foodPost.restaurant,
      pickupTime,
      notes
    });

    await pickupRequest.save();
    
    // Update food post status
    foodPost.status = 'requested';
    foodPost.requestedBy = req.user._id;
    await foodPost.save();

    await pickupRequest.populate([
      { path: 'foodPost', select: 'foodName quantity expiryDate' },
      { path: 'ngo', select: 'name email phone' },
      { path: 'restaurant', select: 'name email phone' }
    ]);

    res.status(201).json(pickupRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pickup requests
router.get('/', auth, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'ngo' || req.user.role === 'biogas') {
      query.ngo = req.user._id;
    } else if (req.user.role === 'restaurant') {
      query.restaurant = req.user._id;
    }

    const requests = await PickupRequest.find(query)
      .populate('foodPost', 'foodName quantity expiryDate location')
      .populate('ngo', 'name email phone')
      .populate('restaurant', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update pickup request status (Restaurant only)
router.put('/:id/status', [auth, authorize('restaurant')], async (req, res) => {
  try {
    const { status } = req.body;
    
    const pickupRequest = await PickupRequest.findOne({
      _id: req.params.id,
      restaurant: req.user._id
    });

    if (!pickupRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    pickupRequest.status = status;
    await pickupRequest.save();

    // Update food post status
    const foodPost = await FoodPost.findById(pickupRequest.foodPost);
    if (status === 'approved') {
      foodPost.status = 'requested';
    } else if (status === 'collected') {
      foodPost.status = 'collected';
    } else if (status === 'rejected') {
      foodPost.status = 'available';
      foodPost.requestedBy = undefined;
    }
    await foodPost.save();

    await pickupRequest.populate([
      { path: 'foodPost', select: 'foodName quantity expiryDate' },
      { path: 'ngo', select: 'name email phone' }
    ]);

    res.json(pickupRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;