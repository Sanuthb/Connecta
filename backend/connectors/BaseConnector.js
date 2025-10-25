// connectors/BaseConnector.js
export default class BaseConnector {
  async create(table, data) {
    throw new Error("Not implemented");
  }
  async readAll(table, query = {}) {
    throw new Error("Not implemented");
  }
  async readOne(table, id) {
    throw new Error("Not implemented");
  }
  async update(table, id, data) {
    throw new Error("Not implemented");
  }
  async delete(table, id) {
    throw new Error("Not implemented");
  }
  async getTableSchema(table) {
    throw new Error("Not implemented");
  }

  async getTableStats(table) {
    throw new Error("Not implemented");
  }

  // Table Management Methods
  async createTable(tableName, columns, foreignKeys = []) {
    throw new Error("Not implemented");
  }

  async dropTable(tableName) {
    throw new Error("Not implemented");
  }

  async addColumn(tableName, column) {
    throw new Error("Not implemented");
  }

  async dropColumn(tableName, columnName) {
    throw new Error("Not implemented");
  }

  async addForeignKey(tableName, column, referenceTable, referenceColumn, constraintName) {
    throw new Error("Not implemented");
  }

  async dropForeignKey(tableName, constraintName) {
    throw new Error("Not implemented");
  }

  async getForeignKeys(tableName) {
    throw new Error("Not implemented");
  }
}
