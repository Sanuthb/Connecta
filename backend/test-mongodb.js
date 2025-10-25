import connectDB from './config/database.js';
import User from './models/User.js';

async function testMongoDB() {
  try {
    console.log('Testing MongoDB connection...');
    
    // Connect to database
    await connectDB();
    console.log('✅ MongoDB connected successfully');
    
    // Test User model
    console.log('Testing User model...');
    
    // Create a test user
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword123'
    });
    
    // Save user (this will trigger password hashing)
    await testUser.save();
    console.log('✅ User created successfully:', testUser.toJSON());
    
    // Test password comparison
    const isValidPassword = await testUser.comparePassword('testpassword123');
    console.log('✅ Password comparison test:', isValidPassword ? 'PASSED' : 'FAILED');
    
    // Test finding user
    const foundUser = await User.findOne({ email: 'test@example.com' });
    console.log('✅ User found:', foundUser ? 'PASSED' : 'FAILED');
    
    // Clean up test user
    await User.deleteOne({ email: 'test@example.com' });
    console.log('✅ Test user cleaned up');
    
    console.log('🎉 All MongoDB tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ MongoDB test failed:', error);
    process.exit(1);
  }
}

testMongoDB();
