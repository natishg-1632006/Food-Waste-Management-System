const cron = require('node-cron');
const FoodPost = require('../models/FoodPost');
const BiogasCollection = require('../models/BiogasCollection');

// Run every minute to check for expired food
const startExpiryChecker = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      
      // Find food items that have expired but not yet processed
      const expiredFoodPosts = await FoodPost.find({
        endTime: { $lt: now },
        status: { $in: ['available', 'requested'] }
      }).populate('restaurant', 'name email');

      for (const foodPost of expiredFoodPosts) {
        // Update food post status to expired
        foodPost.status = 'expired';
        await foodPost.save();

        // Create biogas collection entry
        const biogasEntry = new BiogasCollection({
          foodPost: foodPost._id,
          foodName: foodPost.foodName,
          foodType: foodPost.foodType,
          quantity: foodPost.quantity,
          restaurant: foodPost.restaurant._id,
          expiredAt: now
        });

        await biogasEntry.save();

        // Update status to biogas after creating biogas entry
        foodPost.status = 'biogas';
        await foodPost.save();

        console.log(`Food item ${foodPost.foodName} expired and moved to biogas production`);
      }

      if (expiredFoodPosts.length > 0) {
        console.log(`Processed ${expiredFoodPosts.length} expired food items`);
      }
    } catch (error) {
      console.error('Error in expiry checker:', error);
    }
  });

  console.log('Expiry checker cron job started');
};

module.exports = { startExpiryChecker };