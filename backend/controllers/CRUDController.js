// controllers/CRUDController.js
import DBManager from "../services/DBManager.js";
import { createConnector } from "../connectors/ConnectorFactory.js";

async function getConnector(connectionId) {
  const conn = DBManager.getConnection(connectionId); // may throw
  return createConnector(conn);
}

// POST /api/v1/db/:connectionId/:table
export const createRecord = async (req, res) => {
  try {
    const { connectionId, table } = req.params;
    const data = req.body;
    const connector = await getConnector(connectionId);
    const result = await connector.create(table, data);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/db/:connectionId/:table
export const readAll = async (req, res) => {
  try {
    const { connectionId, table } = req.params;
    const connector = await getConnector(connectionId);
    const results = await connector.readAll(table);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/v1/db/:connectionId/:table/:id
export const readOne = async (req, res) => {
  try {
    const { connectionId, table, id } = req.params;
    const connector = await getConnector(connectionId);
    const doc = await connector.readOne(table, id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/v1/db/:connectionId/:table/:id
export const updateRecord = async (req, res) => {
  try {
    const { connectionId, table, id } = req.params;
    const data = req.body;
    const connector = await getConnector(connectionId);
    const updated = await connector.update(table, id, data);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/v1/db/:connectionId/:table/:id
export const deleteRecord = async (req, res) => {
  try {
    const { connectionId, table, id } = req.params;
    const connector = await getConnector(connectionId);
    const deleted = await connector.delete(table, id);
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  
};


// GET /api/v1/db/:connectionId/tables
export const listTables = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const conn = DBManager.getConnection(connectionId);
    const connector = createConnector(conn);

    if (!connector.listTables) return res.status(400).json({ error: "listTables not supported for this DB" });

    const tables = await connector.listTables();
    res.json({ tables });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
