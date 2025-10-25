import React, { useState, useEffect } from "react";
import { Copy, Play, Code, Globe, Key, Database } from "lucide-react";
import { publicAPI } from "../../services/api";
import toast from "react-hot-toast";

const ApiExplorer = ({ projectId, projectName, tables = [] }) => {
  const [method, setMethod] = useState("GET");
  const [selectedTable, setSelectedTable] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [requestBody, setRequestBody] = useState("{}");

  useEffect(() => {
    if (tables.length > 0 && !selectedTable) {
      setSelectedTable(tables[0]);
    }
  }, [tables, selectedTable]);

  const apiBase = window.location.origin.replace("5173", "9000");
  
  const getEndpointUrl = () => {
    if (!apiKey || !selectedTable) return "";
    
    const base = `${apiBase}/api/public/${apiKey}/${selectedTable}`;
    
    switch (method) {
      case "GET":
        return base;
      case "POST":
        return base;
      case "PUT":
      case "PATCH":
        return `${base}/:id`;
      case "DELETE":
        return `${base}/:id`;
      default:
        return base;
    }
  };

  const getCurlCommand = () => {
    const url = getEndpointUrl();
    if (!url) return "";

    const headers = {
      "Content-Type": "application/json"
    };

    let curl = `curl -X ${method}`;
    
    Object.entries(headers).forEach(([key, value]) => {
      curl += ` \\\n  -H "${key}: ${value}"`;
    });

    if (method === "POST" || method === "PUT" || method === "PATCH") {
      curl += ` \\\n  -d '${requestBody}'`;
    }

    curl += ` \\\n  "${url}"`;

    return curl;
  };

  const testEndpoint = async () => {
    if (!apiKey || !selectedTable) {
      toast.error("Please provide API key and select a table");
      return;
    }

    setLoading(true);
    setResponse(null);

    try {
      const url = `${apiBase}/api/public/${apiKey}/${selectedTable}`;
      const options = {
        method,
        headers: {
          "Content-Type": "application/json"
        }
      };

      if (method === "POST" || method === "PUT" || method === "PATCH") {
        options.body = requestBody;
      }

      const res = await fetch(url, options);
      const data = await res.json();

      setResponse({
        status: res.status,
        statusText: res.statusText,
        data: data,
        headers: Object.fromEntries(res.headers.entries())
      });

      if (res.ok) {
        toast.success("Request successful");
      } else {
        toast.error(`Request failed: ${res.status}`);
      }
    } catch (error) {
      setResponse({
        error: error.message
      });
      toast.error("Request failed");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const formatJson = (obj) => {
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return String(obj);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Code className="text-blue-600" />
          API Explorer
        </h2>
        <p className="text-gray-600 mb-4">
          Test your public API endpoints and generate code examples.
        </p>
      </div>

      {/* Configuration */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4">Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="w-full border rounded-lg p-2 font-mono text-sm"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Table
            </label>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="w-full border rounded-lg p-2"
            >
              <option value="">Select a table</option>
              {tables.map((table) => (
                <option key={table} value={table}>
                  {table}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Request Builder */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4">Request Builder</h3>
        
        <div className="space-y-4">
          {/* Method Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              HTTP Method
            </label>
            <div className="flex gap-2">
              {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    method === m
                      ? m === "GET" ? "bg-green-100 text-green-800 border-2 border-green-300"
                        : m === "POST" ? "bg-blue-100 text-blue-800 border-2 border-blue-300"
                        : m === "PUT" ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-300"
                        : m === "PATCH" ? "bg-purple-100 text-purple-800 border-2 border-purple-300"
                        : "bg-red-100 text-red-800 border-2 border-red-300"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Request Body */}
          {(method === "POST" || method === "PUT" || method === "PATCH") && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Request Body (JSON)
              </label>
              <textarea
                value={requestBody}
                onChange={(e) => setRequestBody(e.target.value)}
                placeholder='{"key": "value"}'
                className="w-full border rounded-lg p-3 font-mono text-sm h-32"
              />
            </div>
          )}

          {/* Endpoint URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Endpoint URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={getEndpointUrl()}
                readOnly
                className="flex-1 border rounded-lg p-2 font-mono text-sm bg-gray-50"
              />
              <button
                onClick={() => copyToClipboard(getEndpointUrl())}
                className="p-2 border rounded-lg hover:bg-gray-50"
                title="Copy URL"
              >
                <Copy size={16} />
              </button>
            </div>
          </div>

          {/* Test Button */}
          <div className="flex justify-end">
            <button
              onClick={testEndpoint}
              disabled={loading || !apiKey || !selectedTable}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Test Endpoint
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* cURL Command */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe className="text-blue-600" />
          cURL Command
        </h3>
        <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm font-mono whitespace-pre-wrap">
            {getCurlCommand() || "Configure API key and table to generate cURL command"}
          </pre>
        </div>
        <button
          onClick={() => copyToClipboard(getCurlCommand())}
          className="mt-2 flex items-center gap-2 px-3 py-1 text-sm border rounded-lg hover:bg-gray-50"
        >
          <Copy size={14} />
          Copy cURL
        </button>
      </div>

      {/* Response */}
      {response && (
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-4">Response</h3>
          
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Status:</span>
              <span className={`px-2 py-1 rounded text-sm font-medium ${
                response.status >= 200 && response.status < 300
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}>
                {response.status} {response.statusText}
              </span>
            </div>

            {/* Headers */}
            {response.headers && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Headers</h4>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <pre className="text-xs font-mono whitespace-pre-wrap">
                    {formatJson(response.headers)}
                  </pre>
                </div>
              </div>
            )}

            {/* Body */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Response Body</h4>
              <div className="bg-gray-50 p-3 rounded-lg max-h-96 overflow-y-auto">
                <pre className="text-xs font-mono whitespace-pre-wrap">
                  {response.error ? response.error : formatJson(response.data)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* API Documentation */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Database className="text-blue-600" />
          API Documentation
        </h3>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Public API Endpoints</h4>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-mono bg-blue-100 px-2 py-1 rounded">GET</span>
                <span className="ml-2">Retrieve all records from a table</span>
              </div>
              <div>
                <span className="font-mono bg-blue-100 px-2 py-1 rounded">POST</span>
                <span className="ml-2">Create a new record</span>
              </div>
              <div>
                <span className="font-mono bg-blue-100 px-2 py-1 rounded">PUT/PATCH</span>
                <span className="ml-2">Update an existing record (requires :id)</span>
              </div>
              <div>
                <span className="font-mono bg-blue-100 px-2 py-1 rounded">DELETE</span>
                <span className="ml-2">Delete a record (requires :id)</span>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-900 mb-2">Authentication</h4>
            <p className="text-sm text-yellow-800">
              Public API endpoints use API keys for authentication. Include your API key in the URL path.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiExplorer;
