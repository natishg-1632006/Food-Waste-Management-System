const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/food-waste-management', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const createMainAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('Main admin already exists:', existingAdmin.email);
      return;
    }

    const mainAdmin = new User({
      name: 'Main Administrator',
      email: 'admin@foodshare.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
      address: 'FoodShare Headquarters',
      isApproved: true,
      isBlocked: false
    });

    await mainAdmin.save();
    console.log('Main admin created successfully!');
    console.log('Email: admin@foodshare.com');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error creating main admin:', error);
  } finally {
    mongoose.connection.close();
  }
};

createMainAdmin();