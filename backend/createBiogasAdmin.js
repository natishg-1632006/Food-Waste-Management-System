const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/food-waste-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const createBiogasAdmin = async () => {
  try {
    // Check if biogas admin already exists
    const existingBiogasAdmin = await User.findOne({ role: 'biogas' });
    
    if (existingBiogasAdmin) {
      console.log('Biogas admin already exists:', existingBiogasAdmin.email);
      return;
    }

    // Create biogas admin user
    const biogasAdmin = new User({
      name: 'Biogas Administrator',
      email: 'biogas@foodshare.com',
      password: 'biogas123', // This will be hashed automatically by the pre-save hook
      role: 'biogas',
      phone: '+1234567890',
      address: 'Biogas Production Facility',
      isApproved: true,
      isBlocked: false
    });

    await biogasAdmin.save();
    console.log('Biogas admin created successfully!');
    console.log('Email: biogas@foodshare.com');
    console.log('Password: biogas123');
    
  } catch (error) {
    console.error('Error creating biogas admin:', error);
  } finally {
    mongoose.connection.close();
  }
};

createBiogasAdmin();