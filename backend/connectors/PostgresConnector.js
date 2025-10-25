// connectors/PostgresConnector.js
import BaseConnector from "./BaseConnector.js";

function sanitizeTableName(t) {
  // Allow alphanumeric, underscores, and basic special characters
  // PostgreSQL allows more characters when quoted
  if (!/^[a-zA-Z0-9_\-\.]+$/.test(t)) {
    console.warn(`Table name "${t}" contains special characters, using as-is with quotes`);
  }
  return t;
}

export default class PostgresConnector extends BaseConnector {
  constructor(pool, meta = {}) {
    super();
    this.pool = pool;
    this.schema = meta.schema || "public";
  }

  _fullTable(table) {
    return `${this.schema}."${sanitizeTableName(table)}"`;
  }

  async create(table, data) {
    const keys = Object.keys(data);
    if (keys.length === 0) throw new Error("No data provided");
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");
    const quotedKeys = keys.map(key => `"${key}"`).join(",");
    const q = `INSERT INTO ${this._fullTable(table)} (${quotedKeys}) VALUES (${placeholders}) RETURNING *`;
    
    console.log('PostgresConnector.create - SQL Query:', q);
    console.log('PostgresConnector.create - Values:', values);
    console.log('PostgresConnector.create - Table:', table);
    console.log('PostgresConnector.create - Full Table:', this._fullTable(table));
    
    try {
      const { rows } = await this.pool.query(q, values);
      return rows[0];
    } catch (dbError) {
      console.error('PostgreSQL Error:', dbError);
      console.error('Error Code:', dbError.code);
      console.error('Error Detail:', dbError.detail);
      console.error('Error Hint:', dbError.hint);
      
      // Provide more helpful error messages
      if (dbError.code === '42P01') {
        throw new Error(`Table "${table}" does not exist`);
      } else if (dbError.code === '42703') {
        throw new Error(`Column does not exist in table "${table}"`);
      } else if (dbError.code === '23505') {
        throw new Error(`Duplicate key value violates unique constraint`);
      } else if (dbError.code === '23502') {
        throw new Error(`Not null constraint violation`);
      } else if (dbError.code === '23503') {
        throw new Error(`Foreign key constraint violation`);
      }
      
      throw dbError;
    }
  }

  async readAll(table) {
    const q = `SELECT * FROM ${this._fullTable(table)} LIMIT 1000`;
    const { rows } = await this.pool.query(q);
    return rows;
  }

  async readOne(table, id) {
    const q = `SELECT * FROM ${this._fullTable(table)} WHERE "id" = $1 LIMIT 1`;
    const { rows } = await this.pool.query(q, [id]);
    return rows[0] || null;
  }

  async update(table, id, data) {
    const keys = Object.keys(data);
    if (keys.length === 0) throw new Error("No data provided");
    const values = Object.values(data);
    const setClause = keys.map((k, i) => `"${k}" = $${i + 1}`).join(", ");
    const q = `UPDATE ${this._fullTable(table)} SET ${setClause} WHERE "id" = $${keys.length + 1} RETURNING *`;
    const { rows } = await this.pool.query(q, [...values, id]);
    if (rows.length === 0) {
      throw new Error("Record not found or no changes made");
    }
    return rows[0];
  }

  async delete(table, id) {
    const q = `DELETE FROM ${this._fullTable(table)} WHERE "id" = $1 RETURNING *`;
    const { rows } = await this.pool.query(q, [id]);
    if (rows.length === 0) {
      throw new Error("Record not found");
    }
    return rows[0];
  }
  async listTables() {
  const res = await this.pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = $1 AND table_type='BASE TABLE'
  `, [this.schema]);
  return res.rows.map(r => r.table_name);
}

async getTableSchema(table) {
  const q = `
    SELECT 
      column_name,
      data_type,
      is_nullable,
      column_default,
      character_maximum_length
    FROM information_schema.columns
    WHERE table_schema = $1 AND table_name = $2
    ORDER BY ordinal_position
  `;
  const { rows } = await this.pool.query(q, [this.schema, table]);
  return rows;
}

async getTableStats(table) {
  const countQuery = `SELECT COUNT(*) as count FROM ${this._fullTable(table)}`;
  const { rows } = await this.pool.query(countQuery);
  return { 
    rowCount: parseInt(rows[0].count),
    tableName: table 
  };
}

// Table Management Methods
async createTable(tableName, columns, foreignKeys = []) {
  const sanitizedTableName = sanitizeTableName(tableName);
  
  // Build column definitions
  const columnDefs = columns.map(col => {
    let def = `"${col.name}" ${col.type}`;
    if (col.notNull) def += ' NOT NULL';
    if (col.defaultValue) def += ` DEFAULT '${col.defaultValue}'`;
    if (col.isPrimary) def += ' PRIMARY KEY';
    return def;
  }).join(', ');

  // Create table
  const createQuery = `CREATE TABLE ${this.schema}."${sanitizedTableName}" (${columnDefs})`;
  await this.pool.query(createQuery);

  // Add foreign keys if any
  for (const fk of foreignKeys) {
    if (fk.column && fk.referenceTable && fk.referenceColumn) {
      const constraintName = fk.constraintName || `fk_${sanitizedTableName}_${fk.column}`;
      const fkQuery = `
        ALTER TABLE ${this.schema}."${sanitizedTableName}" 
        ADD CONSTRAINT "${constraintName}" 
        FOREIGN KEY ("${fk.column}") 
        REFERENCES ${this.schema}."${fk.referenceTable}" ("${fk.referenceColumn}")
      `;
      await this.pool.query(fkQuery);
    }
  }

  return { success: true, message: `Table ${tableName} created successfully` };
}

async dropTable(tableName) {
  const sanitizedTableName = sanitizeTableName(tableName);
  const dropQuery = `DROP TABLE IF EXISTS ${this.schema}."${sanitizedTableName}" CASCADE`;
  await this.pool.query(dropQuery);
  return { success: true, message: `Table ${tableName} dropped successfully` };
}

async addColumn(tableName, column) {
  const sanitizedTableName = sanitizeTableName(tableName);
  let columnDef = `"${column.name}" ${column.type}`;
  if (column.notNull) columnDef += ' NOT NULL';
  if (column.defaultValue) columnDef += ` DEFAULT '${column.defaultValue}'`;
  
  const addColumnQuery = `ALTER TABLE ${this.schema}."${sanitizedTableName}" ADD COLUMN ${columnDef}`;
  await this.pool.query(addColumnQuery);
  return { success: true, message: `Column ${column.name} added successfully` };
}

async dropColumn(tableName, columnName) {
  const sanitizedTableName = sanitizeTableName(tableName);
  const dropColumnQuery = `ALTER TABLE ${this.schema}."${sanitizedTableName}" DROP COLUMN IF EXISTS "${columnName}"`;
  await this.pool.query(dropColumnQuery);
  return { success: true, message: `Column ${columnName} dropped successfully` };
}

async addForeignKey(tableName, column, referenceTable, referenceColumn, constraintName) {
  const sanitizedTableName = sanitizeTableName(tableName);
  const sanitizedRefTable = sanitizeTableName(referenceTable);
  const fkName = constraintName || `fk_${sanitizedTableName}_${column}`;
  
  const fkQuery = `
    ALTER TABLE ${this.schema}."${sanitizedTableName}" 
    ADD CONSTRAINT "${fkName}" 
    FOREIGN KEY ("${column}") 
    REFERENCES ${this.schema}."${sanitizedRefTable}" ("${referenceColumn}")
  `;
  await this.pool.query(fkQuery);
  return { success: true, message: `Foreign key ${fkName} added successfully` };
}

async dropForeignKey(tableName, constraintName) {
  const sanitizedTableName = sanitizeTableName(tableName);
  const dropFkQuery = `ALTER TABLE ${this.schema}."${sanitizedTableName}" DROP CONSTRAINT IF EXISTS "${constraintName}"`;
  await this.pool.query(dropFkQuery);
  return { success: true, message: `Foreign key ${constraintName} dropped successfully` };
}

async getForeignKeys(tableName) {
  const sanitizedTableName = sanitizeTableName(tableName);
  const fkQuery = `
    SELECT 
      tc.constraint_name,
      kcu.column_name,
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_name = $1
      AND tc.table_schema = $2
  `;
  
  const { rows } = await this.pool.query(fkQuery, [sanitizedTableName, this.schema]);
  return rows.map(row => ({
    constraintName: row.constraint_name,
    column: row.column_name,
    referenceTable: row.foreign_table_name,
    referenceColumn: row.foreign_column_name
  }));
}

}

