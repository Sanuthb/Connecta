import express from "express";
import DBManager from "../services/DBManager.js";
import { createConnector } from "../connectors/ConnectorFactory.js";

const router = express.Router();

// Get schema for a table
router.get("/:connectionId/:table/schema", async (req, res) => {
  try {
    const { connectionId, table } = req.params;
    const conn = DBManager.getConnection(connectionId);
    const connector = createConnector(conn);
    
    if (!connector.getTableSchema) {
      return res.status(400).json({ error: "Schema inspection not supported" });
    }
    
    const schema = await connector.getTableSchema(table);
    res.json({ table, schema });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats for a table
router.get("/:connectionId/:table/stats", async (req, res) => {
  try {
    const { connectionId, table } = req.params;
    const conn = DBManager.getConnection(connectionId);
    const connector = createConnector(conn);
    
    if (!connector.getTableStats) {
      return res.status(400).json({ error: "Stats not supported" });
    }
    
    const stats = await connector.getTableStats(table);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;