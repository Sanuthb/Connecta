import DBManager from "../services/DBManager.js";
import { createConnector } from "../connectors/ConnectorFactory.js";
import { getProjectById, updateProjectById } from "./ProjectController.js";

// Generate public API token for a project
export const generatePublicAPI = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tables, permissions = ["GET", "POST", "PUT", "DELETE"] } = req.body;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (project.status !== 'connected') {
      return res.status(400).json({ error: 'Project is not connected' });
    }
    
    // Generate API key
    const apiKey = `pk_${Buffer.from(`${projectId}-${Date.now()}`).toString('base64')}`;
    
    // Store API key mapping
    DBManager.setPublicAPI(apiKey, {
      connectionId: project.connectionId,
      projectId,
      userId,
      tables: tables || '*', // '*' means all tables
      permissions,
      createdAt: new Date()
    });
    
    // Add to project's public APIs
    project.publicAPIs.push({
      apiKey,
      tables: tables || '*',
      permissions,
      createdAt: new Date()
    });
    updateProjectById(projectId, project);
    
    res.json({
      apiKey,
      baseUrl: `/api/public/${apiKey}`,
      permissions,
      tables,
      projectId
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const handlePublicAPI = async (req, res) => {
  try {
    const { apiKey, table, id } = req.params;
    const method = req.method;
    
    // Verify API key
    const apiConfig = DBManager.getPublicAPI(apiKey);
    if (!apiConfig) {
      return res.status(401).json({ error: "Invalid API key" });
    }
    
    // Check table permission
    if (apiConfig.tables !== '*' && !apiConfig.tables.includes(table)) {
      return res.status(403).json({ error: "Table not allowed" });
    }
    
    // Check method permission
    if (!apiConfig.permissions.includes(method)) {
      return res.status(403).json({ error: "Method not allowed" });
    }
    
    const connector = await createConnector(
      DBManager.getConnection(apiConfig.connectionId)
    );
    
    // Route to appropriate CRUD operation
    switch (method) {
      case "GET":
        if (id) {
          // GET /:apiKey/:table/:id - Get single record
          const result = await connector.readOne(table, id);
          if (!result) {
            return res.status(404).json({ error: "Record not found" });
          }
          return res.json(result);
        } else {
          // GET /:apiKey/:table - Get all records
          const results = await connector.readAll(table);
          return res.json(results);
        }
        
      case "POST":
        // POST /:apiKey/:table - Create new record
        const created = await connector.create(table, req.body);
        return res.status(201).json(created);
        
      case "PUT":
      case "PATCH":
        if (!id) {
          return res.status(400).json({ error: "ID required for update" });
        }
        // PUT/PATCH /:apiKey/:table/:id - Update record
        const updated = await connector.update(table, id, req.body);
        return res.json(updated);
        
      case "DELETE":
        if (!id) {
          return res.status(400).json({ error: "ID required for delete" });
        }
        // DELETE /:apiKey/:table/:id - Delete record
        const deleted = await connector.delete(table, id);
        return res.json(deleted);
        
      default:
        return res.status(405).json({ error: "Method not supported" });
    }
  } catch (err) {
    console.error('Public API error:', err);
    res.status(500).json({ error: err.message });
  }
};