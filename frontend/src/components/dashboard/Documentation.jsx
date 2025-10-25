import React from 'react';
import { BookOpen, Code, Database, Key, ExternalLink } from 'lucide-react';

const Documentation = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <BookOpen className="text-blue-600" />
          API Documentation
        </h1>
        
        <div className="space-y-8">
          {/* Getting Started */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Getting Started</h2>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 mb-4">
                The Universal DB Connector provides a RESTful API for managing database connections and performing CRUD operations.
              </p>
              <div className="space-y-2">
                <p><strong>Base URL:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{`http://localhost:9000/api`}</code></p>
                <p><strong>Authentication:</strong> Bearer token or API key</p>
                <p><strong>Content-Type:</strong> application/json</p>
              </div>
            </div>
          </section>

          {/* Authentication */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Key className="text-blue-600" />
              Authentication
            </h2>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold">Bearer Token</h3>
                <p className="text-gray-600">Include your JWT token in the Authorization header:</p>
                <code className="block bg-gray-100 p-2 rounded mt-2">
                  {`Authorization: Bearer your-jwt-token`}
                </code>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold">API Key</h3>
                <p className="text-gray-600">Use your API key in the URL path:</p>
                <code className="block bg-gray-100 p-2 rounded mt-2">
                  {`/api/public/your-api-key/table-name`}
                </code>
              </div>
            </div>
          </section>

          {/* Database Operations */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Database className="text-blue-600" />
              Database Operations
            </h2>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-green-600">GET /api/projects/{`{projectId}`}/tables</h3>
                <p className="text-gray-600 mb-2">Get all tables in a project</p>
                <code className="block bg-gray-100 p-2 rounded text-sm">
                  {`curl -H "Authorization: Bearer token" http://localhost:9000/api/projects/123/tables`}
                </code>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-blue-600">GET /api/projects/{`{projectId}`}/tables/{`{tableName}`}</h3>
                <p className="text-gray-600 mb-2">Get all records from a table</p>
                <code className="block bg-gray-100 p-2 rounded text-sm">
                  {`curl -H "Authorization: Bearer token" http://localhost:9000/api/projects/123/tables/users`}
                </code>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-orange-600">POST /api/projects/{`{projectId}`}/tables/{`{tableName}`}</h3>
                <p className="text-gray-600 mb-2">Create a new record</p>
                <code className="block bg-gray-100 p-2 rounded text-sm">
                  {`curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d '{"name": "John", "email": "john@example.com"}' http://localhost:9000/api/projects/123/tables/users`}
                </code>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-purple-600">PUT /api/projects/{`{projectId}`}/tables/{`{tableName}`}/{`{id}`}</h3>
                <p className="text-gray-600 mb-2">Update a record</p>
                <code className="block bg-gray-100 p-2 rounded text-sm">
                  {`curl -X PUT -H "Authorization: Bearer token" -H "Content-Type: application/json" -d '{"name": "Jane"}' http://localhost:9000/api/projects/123/tables/users/1`}
                </code>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-red-600">DELETE /api/projects/{`{projectId}`}/tables/{`{tableName}`}/{`{id}`}</h3>
                <p className="text-gray-600 mb-2">Delete a record</p>
                <code className="block bg-gray-100 p-2 rounded text-sm">
                  {`curl -X DELETE -H "Authorization: Bearer token" http://localhost:9000/api/projects/123/tables/users/1`}
                </code>
              </div>
            </div>
          </section>

          {/* Public API */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ExternalLink className="text-blue-600" />
              Public API
            </h2>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-gray-700 mb-2">
                Generate public API keys to allow external access to your data without authentication.
              </p>
              <div className="space-y-2">
                <p><strong>Generate API Key:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{`POST /api/public/generate/{projectId}`}</code></p>
                <p><strong>Use API Key:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{`GET /api/public/{apiKey}/{tableName}`}</code></p>
              </div>
            </div>
          </section>

          {/* Error Codes */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Error Codes</h2>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span><strong>400</strong> Bad Request</span>
                <span className="text-gray-600">Invalid request data</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span><strong>401</strong> Unauthorized</span>
                <span className="text-gray-600">Invalid or missing authentication</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span><strong>403</strong> Forbidden</span>
                <span className="text-gray-600">Access denied</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span><strong>404</strong> Not Found</span>
                <span className="text-gray-600">Resource not found</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span><strong>500</strong> Internal Server Error</span>
                <span className="text-gray-600">Server error</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Documentation;
