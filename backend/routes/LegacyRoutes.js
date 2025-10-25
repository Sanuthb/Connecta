import express from 'express';
import { createConnector } from '../connectors/ConnectorFactory.js';
import DBManager from '../services/DBManager.js';

const router = express.Router();

// Legacy database connection test
router.post('/connect', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'Connection URL is required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    await connector.testConnection();
    
    res.json({ 
      success: true, 
      message: 'Connection successful',
      connection: { url, connected: true }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy table creation
router.post('/create', async (req, res) => {
  try {
    const { url, tablename, columns } = req.body;
    if (!url || !tablename || !columns) {
      return res.status(400).json({ error: 'URL, table name, and columns are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.createTable(tablename, columns);
    
    res.json({ 
      success: true, 
      message: 'Table created successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy table drop
router.post('/drop', async (req, res) => {
  try {
    const { url, tablename } = req.body;
    if (!url || !tablename) {
      return res.status(400).json({ error: 'URL and table name are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.dropTable(tablename);
    
    res.json({ 
      success: true, 
      message: 'Table dropped successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy data insertion
router.post('/insert', async (req, res) => {
  try {
    const { url, tablename, values } = req.body;
    if (!url || !tablename || !values) {
      return res.status(400).json({ error: 'URL, table name, and values are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const results = [];
    
    for (const value of values) {
      const result = await connector.create(tablename, value);
      results.push(result);
    }
    
    res.json({ 
      success: true, 
      message: 'Data inserted successfully',
      data: results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy data reading
router.post('/read', async (req, res) => {
  try {
    const { url, tablename, filters, limit } = req.body;
    if (!url || !tablename) {
      return res.status(400).json({ error: 'URL and table name are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const data = await connector.readAll(tablename, { filters, limit });
    
    res.json({ 
      success: true, 
      message: 'Data retrieved successfully',
      data: data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy data update
router.post('/update', async (req, res) => {
  try {
    const { url, tablename, id, updates } = req.body;
    if (!url || !tablename || !id || !updates) {
      return res.status(400).json({ error: 'URL, table name, ID, and updates are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.update(tablename, id, updates);
    
    res.json({ 
      success: true, 
      message: 'Data updated successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy data deletion
router.delete('/delete/:id', async (req, res) => {
  try {
    const { url, tablename } = req.body;
    const { id } = req.params;
    
    if (!url || !tablename || !id) {
      return res.status(400).json({ error: 'URL, table name, and ID are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.delete(tablename, id);
    
    res.json({ 
      success: true, 
      message: 'Data deleted successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy schema retrieval
router.post('/schema', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'Connection URL is required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const tables = await connector.listTables();
    const schema = [];
    
    for (const tableName of tables) {
      const tableSchema = await connector.getTableSchema(tableName);
      const foreignKeys = await connector.getForeignKeys(tableName);
      
      schema.push({
        name: tableName,
        columns: tableSchema,
        foreignKeys: foreignKeys
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Schema retrieved successfully',
      data: schema
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy column addition
router.post('/add-column', async (req, res) => {
  try {
    const { url, tablename, column } = req.body;
    if (!url || !tablename || !column) {
      return res.status(400).json({ error: 'URL, table name, and column are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.addColumn(tablename, column);
    
    res.json({ 
      success: true, 
      message: 'Column added successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy column drop
router.post('/drop-column', async (req, res) => {
  try {
    const { url, tablename, columnName } = req.body;
    if (!url || !tablename || !columnName) {
      return res.status(400).json({ error: 'URL, table name, and column name are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.dropColumn(tablename, columnName);
    
    res.json({ 
      success: true, 
      message: 'Column dropped successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy foreign key addition
router.post('/add-foreign-key', async (req, res) => {
  try {
    const { url, tablename, column, referenceTable, referenceColumn, constraintName } = req.body;
    if (!url || !tablename || !column || !referenceTable || !referenceColumn) {
      return res.status(400).json({ error: 'URL, table name, column, reference table, and reference column are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.addForeignKey(tablename, column, referenceTable, referenceColumn, constraintName);
    
    res.json({ 
      success: true, 
      message: 'Foreign key added successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy foreign key drop
router.post('/drop-foreign-key', async (req, res) => {
  try {
    const { url, tablename, constraintName } = req.body;
    if (!url || !tablename || !constraintName) {
      return res.status(400).json({ error: 'URL, table name, and constraint name are required' });
    }

    const connector = await createConnector({ type: 'postgres', connectionString: url });
    const result = await connector.dropForeignKey(tablename, constraintName);
    
    res.json({ 
      success: true, 
      message: 'Foreign key dropped successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Legacy supported databases
router.get('/supported-databases', (req, res) => {
  res.json({
    success: true,
    data: [
      { name: 'PostgreSQL', type: 'postgres', description: 'PostgreSQL database' },
      { name: 'NeonDB', type: 'neondb', description: 'NeonDB PostgreSQL service' },
      { name: 'Supabase', type: 'supabase', description: 'Supabase PostgreSQL service' },
      { name: 'MongoDB', type: 'mongodb', description: 'MongoDB database' },
      { name: 'Firebase', type: 'firebase', description: 'Firebase Firestore' }
    ]
  });
});

// Legacy database stats
router.get('/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalConnections: DBManager.getConnectionCount(),
      activeConnections: DBManager.getActiveConnectionCount(),
      supportedDatabases: 5,
      uptime: process.uptime()
    }
  });
});

export default router;
