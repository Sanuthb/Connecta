// connectors/SupabaseConnector.js
import BaseConnector from "./BaseConnector.js";

export default class SupabaseConnector extends BaseConnector {
  constructor(client) {
    super();
    this.client = client; // supabase client
  }

  async create(table, data) {
    const { data: d, error } = await this.client.from(table).insert([data]).select().single();
    if (error) throw error;
    return d;
  }

  async readAll(table) {
    const { data, error } = await this.client.from(table).select("*");
    if (error) throw error;
    return data;
  }

  async readOne(table, id) {
    const { data, error } = await this.client.from(table).select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  }

  async update(table, id, data) {
    const { data: d, error } = await this.client.from(table).update(data).eq("id", id).select().single();
    if (error) throw error;
    return d;
  }

  async delete(table, id) {
    const { data: d, error } = await this.client.from(table).delete().eq("id", id).single();
    if (error) throw error;
    return d;
  }
  async listTables() {
    try {
      console.log('🔍 Starting Supabase table discovery...');
      
      // Method 1: Try RPC function if it exists
      try {
        const { data: rpcData, error: rpcError } = await this.client.rpc('get_public_tables');
        if (!rpcError && rpcData && rpcData.length > 0) {
          console.log('✅ RPC method successful, found tables:', rpcData.length);
          return rpcData.map(row => row.table_name || row.tablename);
        }
        console.log('⚠️ RPC method failed or returned no data:', rpcError?.message);
      } catch (rpcErr) {
        console.log('⚠️ RPC method not available:', rpcErr.message);
      }
      
      // Method 2: Try direct information_schema access
      try {
        const { data, error } = await this.client
          .from('information_schema.tables')
          .select('table_name')
          .eq('table_schema', 'public')
          .neq('table_name', 'spatial_ref_sys');
        
        if (!error && data && data.length > 0) {
          console.log('✅ Direct information_schema access successful, found tables:', data.length);
          return data.map(row => row.table_name);
        }
        console.log('⚠️ Direct information_schema failed or returned no data:', error?.message);
      } catch (directErr) {
        console.log('⚠️ Direct information_schema not accessible:', directErr.message);
      }
      
      // Method 3: Use SQL query via RPC
      try {
        const { data: sqlData, error: sqlError } = await this.client.rpc('execute_sql', {
          sql: `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
        });
        
        if (!sqlError && sqlData) {
          console.log('✅ SQL method successful, found tables:', sqlData.length);
          return sqlData.map(row => row.table_name);
        }
        console.log('⚠️ SQL method failed:', sqlError?.message);
      } catch (sqlErr) {
        console.log('⚠️ SQL method not available:', sqlErr.message);
      }
      
      // Method 4: Comprehensive table discovery with more common names
      console.log('🔄 Using comprehensive table discovery...');
      const commonTables = [
        // User-related tables
        'users', 'user_profiles', 'profiles', 'user_sessions', 'user_settings',
        // Content tables
        'posts', 'comments', 'articles', 'pages', 'content', 'media',
        // Business tables
        'products', 'orders', 'customers', 'categories', 'tags', 'inventory',
        // System tables
        'sessions', 'tokens', 'api_keys', 'notifications', 'settings', 'logs',
        // Project tables
        'projects', 'tasks', 'assignments', 'teams', 'organizations',
        // Interview system (based on your existing tables)
        'interviews', 'interview_candidates', 'candidates', 'applications',
        // Common app tables
        'files', 'uploads', 'documents', 'images', 'videos', 'attachments',
        'payments', 'subscriptions', 'invoices', 'transactions', 'billing',
        'events', 'activities', 'bookings', 'reservations', 'appointments',
        'messages', 'conversations', 'chats', 'reviews', 'ratings',
        'locations', 'addresses', 'contacts', 'companies', 'departments'
      ];
      
      const existingTables = [];
      const batchSize = 3; // Smaller batches for better performance
      
      console.log(`🔍 Checking ${commonTables.length} potential table names...`);
      
      for (let i = 0; i < commonTables.length; i += batchSize) {
        const batch = commonTables.slice(i, i + batchSize);
        const batchPromises = batch.map(async (tableName) => {
          try {
            // Try to query the table with a limit to see if it exists
            const { error: tableError } = await this.client
              .from(tableName)
              .select('*')
              .limit(1);
            
            if (!tableError) {
              console.log(`✅ Found table: ${tableName}`);
              return tableName;
            }
            return null;
          } catch (err) {
            // Table doesn't exist or not accessible
            return null;
          }
        });
        
        const batchResults = await Promise.all(batchPromises);
        existingTables.push(...batchResults.filter(Boolean));
        
        // Add a small delay between batches to avoid rate limiting
        if (i + batchSize < commonTables.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      console.log(`🎉 Table discovery complete! Found ${existingTables.length} tables:`, existingTables);
      
      // If we found tables, return them
      if (existingTables.length > 0) {
        return existingTables;
      }
      
      // If no tables found, try a different approach - check for any accessible tables
      console.log('🔄 No tables found with common names, trying alternative approach...');
      
      // Try to get tables by attempting to access system tables
      const systemTables = ['pg_tables', 'pg_class', 'pg_namespace'];
      for (const sysTable of systemTables) {
        try {
          const { data, error } = await this.client
            .from(sysTable)
            .select('*')
            .limit(1);
          
          if (!error && data) {
            console.log(`✅ System table ${sysTable} accessible, but no user tables found`);
            break;
          }
        } catch (err) {
          continue;
        }
      }
      
      return [];
      
    } catch (error) {
      console.error('❌ Error in Supabase listTables:', error);
      return [];
    }
  }

  async getTableSchema(table) {
    try {
      // Try to get schema using RPC function first
      const { data, error } = await this.client.rpc('get_table_schema', { table_name: table });
      
      if (error) {
        console.log('RPC method failed for schema, trying alternative:', error.message);
        
        // Alternative: Try to get a sample record to infer schema
        try {
          const { data: sampleData, error: sampleError } = await this.client
            .from(table)
            .select('*')
            .limit(1);
          
          if (!sampleError && sampleData && sampleData.length > 0) {
            // Infer schema from sample data
            const sample = sampleData[0];
            return Object.keys(sample).map(key => ({
              column_name: key,
              data_type: typeof sample[key] === 'number' ? 'numeric' : 
                        typeof sample[key] === 'boolean' ? 'boolean' : 'text',
              is_nullable: 'YES',
              column_default: null,
              character_maximum_length: null
            }));
          }
        } catch (err) {
          console.log('Alternative schema method failed:', err.message);
        }
        
        console.error('Error fetching table schema from Supabase:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in Supabase getTableSchema:', error);
      return [];
    }
  }

  async getTableStats(table) {
    try {
      const { count, error } = await this.client
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error('Error fetching table stats from Supabase:', error);
        return { rowCount: 0, tableName: table };
      }
      
      return { 
        rowCount: count || 0,
        tableName: table 
      };
    } catch (error) {
      console.error('Error in Supabase getTableStats:', error);
      return { rowCount: 0, tableName: table };
    }
  }

  // Table Management Methods (Supabase doesn't support programmatic table creation via REST API)
  async createTable(tableName, columns, foreignKeys = []) {
    // Supabase doesn't support programmatic table creation via REST API
    // Users need to create tables via the Supabase dashboard or SQL editor
    throw new Error(`Table creation not supported via Supabase REST API. Please create table "${tableName}" via Supabase dashboard or SQL editor. You can use this SQL:

CREATE TABLE "${tableName}" (
${columns.map(col => {
  let def = `  "${col.name}" ${col.type}`;
  if (col.notNull) def += ' NOT NULL';
  if (col.defaultValue) def += ` DEFAULT '${col.defaultValue}'`;
  if (col.isPrimary) def += ' PRIMARY KEY';
  return def;
}).join(',\n')}
);`);
  }

  async dropTable(tableName) {
    // Supabase doesn't support programmatic table deletion via REST API
    throw new Error(`Table deletion not supported via Supabase REST API. Please drop table "${tableName}" via Supabase dashboard or SQL editor. You can use this SQL:

DROP TABLE IF EXISTS "${tableName}" CASCADE;`);
  }

  async addColumn(tableName, column) {
    // Supabase doesn't support programmatic column addition via REST API
    throw new Error(`Column addition not supported via Supabase REST API. Please add column "${column.name}" via Supabase dashboard or SQL editor. You can use this SQL:

ALTER TABLE "${tableName}" ADD COLUMN "${column.name}" ${column.type}${column.notNull ? ' NOT NULL' : ''}${column.defaultValue ? ` DEFAULT '${column.defaultValue}'` : ''};`);
  }

  async dropColumn(tableName, columnName) {
    // Supabase doesn't support programmatic column deletion via REST API
    throw new Error(`Column deletion not supported via Supabase REST API. Please drop column "${columnName}" via Supabase dashboard or SQL editor. You can use this SQL:

ALTER TABLE "${tableName}" DROP COLUMN IF EXISTS "${columnName}";`);
  }

  async addForeignKey(tableName, column, referenceTable, referenceColumn, constraintName) {
    // Supabase doesn't support programmatic foreign key addition via REST API
    const fkName = constraintName || `fk_${tableName}_${column}`;
    throw new Error(`Foreign key addition not supported via Supabase REST API. Please add foreign key via Supabase dashboard or SQL editor. You can use this SQL:

ALTER TABLE "${tableName}" ADD CONSTRAINT "${fkName}" FOREIGN KEY ("${column}") REFERENCES "${referenceTable}" ("${referenceColumn}");`);
  }

  async dropForeignKey(tableName, constraintName) {
    // Supabase doesn't support programmatic foreign key deletion via REST API
    throw new Error(`Foreign key deletion not supported via Supabase REST API. Please drop foreign key "${constraintName}" via Supabase dashboard or SQL editor. You can use this SQL:

ALTER TABLE "${tableName}" DROP CONSTRAINT IF EXISTS "${constraintName}";`);
  }

  async getForeignKeys(tableName) {
    try {
      // Try to get foreign keys using RPC function
      const { data, error } = await this.client.rpc('get_foreign_keys', { table_name: tableName });
      
      if (error) {
        console.log('RPC method failed for foreign keys:', error.message);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in Supabase getForeignKeys:', error);
      return [];
    }
  }

}
