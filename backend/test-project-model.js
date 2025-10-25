import connectDB from './config/database.js';
import User from './models/User.js';
import Project from './models/Project.js';

async function testProjectModel() {
  try {
    console.log('Testing Project model...');
    
    // Connect to database
    await connectDB();
    console.log('✅ MongoDB connected successfully');
    
    // Create a test user
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword123'
    });
    
    await testUser.save();
    console.log('✅ Test user created:', testUser._id);
    
    // Create a test project
    const testProject = new Project({
      name: 'Test Project',
      dbType: 'mongodb',
      config: {
        connectionString: 'mongodb://localhost:27017',
        dbName: 'testdb'
      },
      userId: testUser._id,
      status: 'pending'
    });
    
    await testProject.save();
    console.log('✅ Test project created:', testProject._id);
    
    // Test project methods
    const projectsByUser = await Project.findByUser(testUser._id);
    console.log('✅ Found projects by user:', projectsByUser.length);
    
    const projectByName = await Project.findByUserAndName(testUser._id, 'Test Project');
    console.log('✅ Found project by name:', projectByName ? 'YES' : 'NO');
    
    // Test user profile with projects count
    const projectsCount = await Project.countDocuments({ userId: testUser._id, isActive: true });
    console.log('✅ User projects count:', projectsCount);
    
    // Clean up
    await Project.deleteOne({ _id: testProject._id });
    await User.deleteOne({ _id: testUser._id });
    console.log('✅ Test data cleaned up');
    
    console.log('🎉 All Project model tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Project model test failed:', error);
    process.exit(1);
  }
}

testProjectModel();
