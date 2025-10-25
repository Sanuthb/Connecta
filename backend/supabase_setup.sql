-- Supabase RPC Functions Setup
-- Run this in your Supabase SQL Editor to enable table listing and schema fetching

-- Function to get all tables in the public schema
CREATE OR REPLACE FUNCTION get_tables()
RETURNS TABLE(table_name text)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT tablename::text
  FROM pg_tables
  WHERE schemaname = 'public'
  ORDER BY tablename;
$$;

-- Function to get table schema information
CREATE OR REPLACE FUNCTION get_table_schema(table_name text)
RETURNS TABLE(
  column_name text,
  data_type text,
  is_nullable text,
  column_default text,
  character_maximum_length integer
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT 
    c.column_name::text,
    c.data_type::text,
    c.is_nullable::text,
    c.column_default::text,
    c.character_maximum_length
  FROM information_schema.columns c
  WHERE c.table_schema = 'public'
    AND c.table_name = $1
  ORDER BY c.ordinal_position;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION get_tables() TO authenticated;
GRANT EXECUTE ON FUNCTION get_table_schema(text) TO authenticated;

-- Also grant to anon users if you want public API access
GRANT EXECUTE ON FUNCTION get_tables() TO anon;
GRANT EXECUTE ON FUNCTION get_table_schema(text) TO anon;
