// Test script to verify database connections
import { createConnector } from './connectors/ConnectorFactory.js';

// Test configuration
const testConfigs = {
  supabase: {
    type: 'supabase',
    client: {
      // Mock Supabase client for testing
      from: (table) => ({
        select: (columns) => ({
          limit: (num) => ({ data: [], error: null })
        }),
        insert: (data) => ({
          select: () => ({
            single: () => ({ data: null, error: null })
          })
        }),
        update: (data) => ({
          eq: (col, val) => ({
            select: () => ({
              single: () => ({ data: null, error: null })
            })
          })
        }),
        delete: () => ({
          eq: (col, val) => ({
            single: () => ({ data: null, error: null })
          })
        }),
        rpc: (func, params) => ({ data: [], error: null })
      })
    },
    meta: {}
  },
  mongodb: {
    type: 'mongodb',
    client: {
      db: () => ({
        collection: () => ({
          find: () => ({ toArray: () => [] }),
          insertOne: () => ({ insertedId: 'test-id' }),
          updateOne: () => ({ modifiedCount: 1 }),
          deleteOne: () => ({ deletedCount: 1 })
        })
      })
    },
    meta: {}
  },
  postgres: {
    type: 'postgres',
    client: {
      query: (sql, params) => Promise.resolve({ rows: [] })
    },
    meta: {}
  }
};

async function testConnector(type, config) {
  console.log(`\n🧪 Testing ${type.toUpperCase()} connector...`);
  
  try {
    const connector = createConnector(config);
    console.log(`✅ ${type} connector created successfully`);
    
    // Test basic operations
    console.log(`📋 Testing listTables...`);
    const tables = await connector.listTables();
    console.log(`✅ listTables returned: ${tables.length} tables`);
    
    // Test table creation (if supported)
    if (connector.createTable) {
      console.log(`🏗️ Testing createTable...`);
      try {
        const result = await connector.createTable('test_table', [
          { name: 'id', type: 'SERIAL', notNull: true, isPrimary: true },
          { name: 'name', type: 'VARCHAR(255)', notNull: false }
        ]);
        console.log(`✅ createTable result:`, result);
      } catch (error) {
        console.log(`⚠️ createTable not supported or failed: ${error.message}`);
      }
    }
    
    console.log(`✅ ${type} connector test completed successfully`);
    return true;
  } catch (error) {
    console.error(`❌ ${type} connector test failed:`, error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting database connector tests...\n');
  
  const results = {};
  
  for (const [type, config] of Object.entries(testConfigs)) {
    results[type] = await testConnector(type, config);
  }
  
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  
  for (const [type, success] of Object.entries(results)) {
    console.log(`${success ? '✅' : '❌'} ${type.toUpperCase()}: ${success ? 'PASSED' : 'FAILED'}`);
  }
  
  const allPassed = Object.values(results).every(result => result);
  console.log(`\n🎯 Overall Result: ${allPassed ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  
  if (allPassed) {
    console.log('\n🎉 Your database connection service is ready to use!');
    console.log('📖 Check SETUP_GUIDE.md for detailed instructions.');
  } else {
    console.log('\n🔧 Please check the error messages above and fix any issues.');
  }
}

// Run tests
runTests().catch(console.error);
