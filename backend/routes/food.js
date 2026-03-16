const express = require('express');
const { body, validationResult } = require('express-validator');
const FoodPost = require('../models/FoodPost');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Create food post (Restaurant only)
router.post('/', [auth, authorize('restaurant')], [
  body('foodName').notEmpty().withMessage('Food name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('quantity').notEmpty().withMessage('Quantity is required'),
  body('startTime').isISO8601().withMessage('Valid start time is required'),
  body('endTime').isISO8601().withMessage('Valid end time is required'),
  body('foodType').notEmpty().withMessage('Food type is required'),
  body('location.address').notEmpty().withMessage('Address is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { startTime, endTime } = req.body;
    
    // Validate time logic
    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ message: 'End time must be greater than start time' });
    }

    if (new Date(startTime) < new Date()) {
      return res.status(400).json({ message: 'Start time cannot be in the past' });
    }

    const foodPost = new FoodPost({
      ...req.body,
      restaurant: req.user._id
    });

    await foodPost.save();
    await foodPost.populate('restaurant', 'name email phone');

    res.status(201).json(foodPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all food posts (with filters)
router.get('/', auth, async (req, res) => {
  try {
    const { status, lat, lng, radius = 10 } = req.query;
    let query = {};

    if (status) query.status = status;
    
    // Prevent NGOs from seeing expired or biogas food
    if (req.user.role === 'ngo') {
      query.status = { $in: ['available'] };
      query.endTime = { $gt: new Date() }; // Only show non-expired food
    }
    
    // Biogas can only see biogas status food
    if (req.user.role === 'biogas') {
      query.status = 'biogas';
    }
    
    // Location-based filtering for NGOs
    if (req.user.role === 'ngo' && lat && lng) {
      query['location.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    // Restaurant sees only their posts
    if (req.user.role === 'restaurant') {
      query.restaurant = req.user._id;
    }

    const foodPosts = await FoodPost.find(query)
      .populate('restaurant', 'name email phone address')
      .populate('requestedBy', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(foodPosts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single food post
router.get('/:id', auth, async (req, res) => {
  try {
    const foodPost = await FoodPost.findById(req.params.id)
      .populate('restaurant', 'name email phone address')
      .populate('requestedBy', 'name email phone');

    if (!foodPost) {
      return res.status(404).json({ message: 'Food post not found' });
    }

    res.json(foodPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update food post (Restaurant only)
router.put('/:id', [auth, authorize('restaurant')], async (req, res) => {
  try {
    const foodPost = await FoodPost.findOne({ 
      _id: req.params.id, 
      restaurant: req.user._id 
    });

    if (!foodPost) {
      return res.status(404).json({ message: 'Food post not found' });
    }

    Object.assign(foodPost, req.body);
    await foodPost.save();
    await foodPost.populate('restaurant', 'name email phone');

    res.json(foodPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete food post (Restaurant only)
router.delete('/:id', [auth, authorize('restaurant')], async (req, res) => {
  try {
    const foodPost = await FoodPost.findOneAndDelete({ 
      _id: req.params.id, 
      restaurant: req.user._id 
    });

    if (!foodPost) {
      return res.status(404).json({ message: 'Food post not found' });
    }

    res.json({ message: 'Food post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;