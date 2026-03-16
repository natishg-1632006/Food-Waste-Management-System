const express = require('express');
const User = require('../models/User');
const FoodPost = require('../models/FoodPost');
const PickupRequest = require('../models/PickupRequest');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', [auth, authorize('admin')], async (req, res) => {
  try {
    const totalFoodPosts = await FoodPost.countDocuments();
    const activeDonations = await FoodPost.countDocuments({ status: 'available' });
    const expiredFood = await FoodPost.countDocuments({ status: 'expired' });
    const successfulPickups = await FoodPost.countDocuments({ status: 'collected' });
    const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
    const pendingApprovals = await User.countDocuments({ isApproved: false, role: { $ne: 'admin' } });

    res.json({
      totalFoodPosts,
      activeDonations,
      expiredFood,
      successfulPickups,
      totalUsers,
      pendingApprovals
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', [auth, authorize('admin')], async (req, res) => {
  try {
    const { role } = req.query;
    let query = { role: { $ne: 'admin' } };
    
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Block user
router.put('/users/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const { isApproved, isBlocked } = req.body;
    
    console.log('Updating user:', req.params.id, 'with data:', { isApproved, isBlocked });
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { 
        ...(isApproved !== undefined && { isApproved }),
        ...(isBlocked !== undefined && { isBlocked })
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('Updated user:', user);
    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all food posts
router.get('/food-posts', [auth, authorize('admin')], async (req, res) => {
  try {
    const foodPosts = await FoodPost.find()
      .populate('restaurant', 'name email')
      .populate('requestedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(foodPosts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete food post
router.delete('/food-posts/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const foodPost = await FoodPost.findByIdAndDelete(req.params.id);
    
    if (!foodPost) {
      return res.status(404).json({ message: 'Food post not found' });
    }

    res.json({ message: 'Food post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all pickup requests
router.get('/requests', [auth, authorize('admin')], async (req, res) => {
  try {
    const requests = await PickupRequest.find()
      .populate('foodPost', 'foodName quantity')
      .populate('ngo', 'name email')
      .populate('restaurant', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;