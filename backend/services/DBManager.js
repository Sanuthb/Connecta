// services/DBManager.js
class DBManager {
  constructor() {
    this.connections = new Map(); // connectionId => { type, client, meta, projectId, userId }
    this.publicAPIs = new Map(); // apiKey => { connectionId, projectId, userId, tables, permissions, createdAt }
  }

  setConnection(id, payload) {
    // payload: { type, client, meta, projectId?, userId? }
    this.connections.set(id, payload);
  }

  getConnection(id) {
    const conn = this.connections.get(id);
    if (!conn) throw new Error(`Connection ${id} not found`);
    return conn;
  }

  hasConnection(id) {
    return this.connections.has(id);
  }

  removeConnection(id) {
    if (this.connections.has(id)) {
      this.connections.delete(id);
    }
  }

  listConnections() {
    return Array.from(this.connections.keys());
  }

  // Get connections by user ID
  getConnectionsByUser(userId) {
    const userConnections = [];
    for (const [connectionId, connection] of this.connections.entries()) {
      if (connection.userId === userId) {
        userConnections.push({ connectionId, ...connection });
      }
    }
    return userConnections;
  }

  // Get connections by project ID
  getConnectionsByProject(projectId) {
    const projectConnections = [];
    for (const [connectionId, connection] of this.connections.entries()) {
      if (connection.projectId === projectId) {
        projectConnections.push({ connectionId, ...connection });
      }
    }
    return projectConnections;
  }
  setPublicAPI(apiKey, config) {
    this.publicAPIs.set(apiKey, config);
  }
  
  getPublicAPI(apiKey) {
    return this.publicAPIs.get(apiKey);
  }
  
  removePublicAPI(apiKey) {
    this.publicAPIs.delete(apiKey);
  }
  
  listPublicAPIs(connectionId) {
    const apis = [];
    for (const [key, config] of this.publicAPIs.entries()) {
      if (config.connectionId === connectionId) {
        apis.push({ apiKey: key, ...config });
      }
    }
    return apis;
  }

  // Get public APIs by project ID
  getPublicAPIsByProject(projectId) {
    const apis = [];
    for (const [key, config] of this.publicAPIs.entries()) {
      if (config.projectId === projectId) {
        apis.push({ apiKey: key, ...config });
      }
    }
    return apis;
  }

  // Get public APIs by user ID
  getPublicAPIsByUser(userId) {
    const apis = [];
    for (const [key, config] of this.publicAPIs.entries()) {
      if (config.userId === userId) {
        apis.push({ apiKey: key, ...config });
      }
    }
    return apis;
  }
}

export default new DBManager();
