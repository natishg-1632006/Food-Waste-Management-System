const express = require('express');
const BiogasCollection = require('../models/BiogasCollection');
const FoodPost = require('../models/FoodPost');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get biogas statistics
router.get('/stats', [auth, authorize('admin')], async (req, res) => {
  try {
    const totalItems = await BiogasCollection.countDocuments();
    const pendingItems = await BiogasCollection.countDocuments({ processingStatus: 'pending' });
    const processingItems = await BiogasCollection.countDocuments({ processingStatus: 'processing' });
    const completedItems = await BiogasCollection.countDocuments({ processingStatus: 'completed' });

    // Calculate total biogas yield
    const completedEntries = await BiogasCollection.find({ processingStatus: 'completed' });
    const totalBiogasYield = completedEntries.reduce((sum, entry) => sum + (entry.biogasYield || 0), 0);

    res.json({
      totalItems,
      pendingItems,
      processingItems,
      completedItems,
      totalBiogasYield
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all biogas entries
router.get('/', [auth, authorize('admin')], async (req, res) => {
  try {
    const { status, foodType, startDate, endDate } = req.query;
    let query = {};

    if (status) query.processingStatus = status;
    if (foodType) query.foodType = foodType;
    if (startDate && endDate) {
      query.expiredAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const biogasEntries = await BiogasCollection.find(query)
      .populate('restaurant', 'name email address')
      .populate('processedBy', 'name email')
      .sort({ expiredAt: -1 });

    res.json(biogasEntries);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update biogas entry processing status
router.put('/:id/status', [auth, authorize('admin')], async (req, res) => {
  try {
    const { processingStatus, biogasYield, notes } = req.body;
    
    const biogasEntry = await BiogasCollection.findById(req.params.id);
    if (!biogasEntry) {
      return res.status(404).json({ message: 'Biogas entry not found' });
    }

    biogasEntry.processingStatus = processingStatus;
    if (biogasYield) biogasEntry.biogasYield = biogasYield;
    if (notes) biogasEntry.notes = notes;
    
    if (processingStatus === 'completed') {
      biogasEntry.processedBy = req.user._id;
      biogasEntry.processedAt = new Date();
    }

    await biogasEntry.save();
    await biogasEntry.populate('restaurant', 'name email');

    res.json(biogasEntry);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get daily biogas summary
router.get('/daily-summary', [auth, authorize('admin')], async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dailyEntries = await BiogasCollection.find({
      expiredAt: { $gte: today, $lt: tomorrow }
    }).populate('restaurant', 'name');

    const summary = {
      date: today.toISOString().split('T')[0],
      totalItems: dailyEntries.length,
      restaurants: [...new Set(dailyEntries.map(entry => entry.restaurant.name))],
      foodTypes: dailyEntries.reduce((acc, entry) => {
        acc[entry.foodType] = (acc[entry.foodType] || 0) + 1;
        return acc;
      }, {})
    };

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;