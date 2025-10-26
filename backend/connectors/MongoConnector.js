// connectors/MongoConnector.js
import BaseConnector from "./BaseConnector.js";
import { ObjectId } from "mongodb";

export default class MongoConnector extends BaseConnector {
  constructor(client, meta = {}) {
    super();
    this.client = client; // MongoClient
    this.db = client.db(meta.dbName || "test");
  }

  _col(collection) {
    return this.db.collection(collection);
  }

  async create(collection, data) {
    const result = await this._col(collection).insertOne(data);
    return { _id: result.insertedId, ...data };
  }

  async readAll(collection, query = {}) {
    return this._col(collection).find(query).limit(1000).toArray();
  }

  async readOne(collection, id) {
    let query;

    if (typeof id === "string" && ObjectId.isValid(id)) {
      query = { _id: new ObjectId(id) };
    } else {
      query = { _id: id };
    }

    return this._col(collection).findOne(query);
  }

  async update(collection, id, data) {
    let objectId;
    if (typeof id === "string" && ObjectId.isValid(id)) {
      objectId = new ObjectId(id);
    } else {
      objectId = id; // Use raw ID if not a valid ObjectId string
    }

    const result = await this._col(collection).findOneAndUpdate(
      { _id: objectId },
      { $set: data },
      { returnDocument: "after" }
    );
    return result.value;
  }

async delete(collection, id) {
    let objectId;
    if (typeof id === 'string' && ObjectId.isValid(id)) {
      objectId = new ObjectId(id);
    } else {
      objectId = id; // Use raw ID if not a valid ObjectId string
    }

    const result = await this._col(collection).findOneAndDelete({ _id: objectId });
    return result.value;
  }


  async listTables() {
    try {
      console.log(
        "MongoDB: Listing collections for database:",
        this.db.databaseName
      );
      const collections = await this.db.listCollections().toArray();
      console.log(
        "MongoDB: Found collections:",
        collections.map((c) => c.name)
      );
      return collections.map((c) => c.name);
    } catch (error) {
      console.error("Error listing MongoDB collections:", error);
      return [];
    }
  }
  async getTableSchema(collection) {
    try {
      // First, try to get schema from metadata document
      const schemaDoc = await this._col(collection).findOne({
        _id: "schema_index",
      });

      if (schemaDoc && schemaDoc.columns) {
        // Return the defined schema columns
        return schemaDoc.columns.map((col) => ({
          column_name: col.name,
          data_type: col.type,
          is_nullable: col.notNull ? "NO" : "YES",
          column_default: col.defaultValue || null,
          character_maximum_length: null,
        }));
      }

      // Fallback: infer from sample documents, but filter out system fields
      const sample = await this._col(collection).findOne({
        _id: { $ne: "schema_index" }, // Exclude schema metadata
      });

      if (!sample) return [];

      // Filter out system fields and metadata
      const systemFields = [
        "_id",
        "__v",
        "createdAt",
        "updatedAt",
        "schema_index",
      ];
      const userFields = Object.keys(sample).filter(
        (key) => !systemFields.includes(key)
      );

      return userFields.map((key) => ({
        column_name: key,
        data_type:
          typeof sample[key] === "object"
            ? "object"
            : typeof sample[key] === "number"
            ? "number"
            : "string",
        is_nullable: "YES",
        column_default: null,
        character_maximum_length: null,
      }));
    } catch (error) {
      console.error("Error getting MongoDB schema:", error);
      return [];
    }
  }

  async getTableStats(collection) {
    const count = await this._col(collection).countDocuments();
    return {
      documentCount: count,
      collectionName: collection,
    };
  }

  async testConnection() {
    try {
      await this.db.admin().ping();
      return true;
    } catch (error) {
      console.error("MongoDB connection test failed:", error);
      return false;
    }
  }

  // Table Management Methods for MongoDB (Collections)
  async createTable(collectionName, columns, foreignKeys = []) {
    try {
      // In MongoDB, we create collections by inserting a document
      // We'll create an index document to establish the collection
      const indexDoc = {
        _id: "schema_index",
        collectionName: collectionName,
        columns: columns,
        foreignKeys: foreignKeys,
        createdAt: new Date(),
        type: "schema_metadata",
      };

      // Create the collection by inserting the schema document
      await this._col(collectionName).insertOne(indexDoc);

      // Create indexes for better performance
      for (const column of columns) {
        if (column.isPrimary || column.name === "_id") {
          // MongoDB automatically creates _id index
          continue;
        }

        try {
          // Create index for the column
          await this._col(collectionName).createIndex({ [column.name]: 1 });
        } catch (indexError) {
          console.warn(
            `Failed to create index for column ${column.name}:`,
            indexError.message
          );
        }
      }

      return {
        success: true,
        message: `Collection ${collectionName} created successfully`,
      };
    } catch (error) {
      throw new Error(`Collection creation failed: ${error.message}`);
    }
  }

  async dropTable(collectionName) {
    try {
      await this.db.dropCollection(collectionName);
      return {
        success: true,
        message: `Collection ${collectionName} dropped successfully`,
      };
    } catch (error) {
      throw new Error(`Collection deletion failed: ${error.message}`);
    }
  }

  async addColumn(collectionName, column) {
    try {
      // In MongoDB, we don't need to alter schema, but we can add validation
      // We'll update the schema metadata document
      const schemaDoc = await this._col(collectionName).findOne({
        _id: "schema_index",
      });

      if (schemaDoc) {
        // Update the schema document
        await this._col(collectionName).updateOne(
          { _id: "schema_index" },
          {
            $push: { columns: column },
            $set: { updatedAt: new Date() },
          }
        );
      } else {
        // Create schema document if it doesn't exist
        await this._col(collectionName).insertOne({
          _id: "schema_index",
          collectionName: collectionName,
          columns: [column],
          createdAt: new Date(),
          type: "schema_metadata",
        });
      }

      // Create index for the new column
      try {
        await this._col(collectionName).createIndex({ [column.name]: 1 });
      } catch (indexError) {
        console.warn(
          `Failed to create index for column ${column.name}:`,
          indexError.message
        );
      }

      return {
        success: true,
        message: `Column ${column.name} added successfully`,
      };
    } catch (error) {
      throw new Error(`Column addition failed: ${error.message}`);
    }
  }

  async dropColumn(collectionName, columnName) {
    try {
      // In MongoDB, we can't drop columns, but we can remove them from schema
      const schemaDoc = await this._col(collectionName).findOne({
        _id: "schema_index",
      });

      if (schemaDoc && schemaDoc.columns) {
        const updatedColumns = schemaDoc.columns.filter(
          (col) => col.name !== columnName
        );

        await this._col(collectionName).updateOne(
          { _id: "schema_index" },
          {
            $set: {
              columns: updatedColumns,
              updatedAt: new Date(),
            },
          }
        );
      }

      // Drop the index for this column
      try {
        await this._col(collectionName).dropIndex({ [columnName]: 1 });
      } catch (indexError) {
        console.warn(
          `Failed to drop index for column ${columnName}:`,
          indexError.message
        );
      }

      return {
        success: true,
        message: `Column ${columnName} removed from schema`,
      };
    } catch (error) {
      throw new Error(`Column removal failed: ${error.message}`);
    }
  }

  async addForeignKey(
    collectionName,
    column,
    referenceTable,
    referenceColumn,
    constraintName
  ) {
    try {
      // MongoDB doesn't have foreign keys, but we can add validation
      const schemaDoc = await this._col(collectionName).findOne({
        _id: "schema_index",
      });

      if (schemaDoc) {
        const foreignKey = {
          column,
          referenceTable,
          referenceColumn,
          constraintName: constraintName || `fk_${collectionName}_${column}`,
          createdAt: new Date(),
        };

        await this._col(collectionName).updateOne(
          { _id: "schema_index" },
          {
            $push: { foreignKeys: foreignKey },
            $set: { updatedAt: new Date() },
          }
        );
      }

      return {
        success: true,
        message: `Foreign key constraint added (validation only)`,
      };
    } catch (error) {
      throw new Error(`Foreign key addition failed: ${error.message}`);
    }
  }

  async dropForeignKey(collectionName, constraintName) {
    try {
      const schemaDoc = await this._col(collectionName).findOne({
        _id: "schema_index",
      });

      if (schemaDoc && schemaDoc.foreignKeys) {
        const updatedForeignKeys = schemaDoc.foreignKeys.filter(
          (fk) => fk.constraintName !== constraintName
        );

        await this._col(collectionName).updateOne(
          { _id: "schema_index" },
          {
            $set: {
              foreignKeys: updatedForeignKeys,
              updatedAt: new Date(),
            },
          }
        );
      }

      return { success: true, message: `Foreign key constraint removed` };
    } catch (error) {
      throw new Error(`Foreign key removal failed: ${error.message}`);
    }
  }

  async getForeignKeys(collectionName) {
    try {
      const schemaDoc = await this._col(collectionName).findOne({ _id: 'schema_index' });
      
      if (schemaDoc && schemaDoc.foreignKeys) {
        console.log(`MongoDB: Found ${schemaDoc.foreignKeys.length} foreign keys in schema_index for ${collectionName}`); // ADDED LOG
        return schemaDoc.foreignKeys.map(fk => ({
          constraintName: fk.constraintName,
          column: fk.column,
          referenceTable: fk.referenceTable,
          referenceColumn: fk.referenceColumn
        }));
      }
      
      // ADDED LOGS to debug why foreign keys are not showing
      if (schemaDoc) {
        console.warn(`MongoDB: Schema index found for ${collectionName} but 'foreignKeys' array is missing or empty. Current keys: ${Object.keys(schemaDoc).join(', ')}`);
      } else {
        console.warn(`MongoDB: Schema index document ('schema_index') not found for ${collectionName}.`);
      }
      
      return [];
    } catch (error) {
      console.error("Error getting foreign keys:", error);
      return [];
    }
  }

  // Clean up connection when done
  async close() {
    if (this.client) {
      await this.client.close();
    }
  }
}
