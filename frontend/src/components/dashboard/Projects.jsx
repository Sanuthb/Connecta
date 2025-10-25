import React, { useEffect, useState } from "react";
import {
  PlusCircle,
  Database,
  Key,
  Folder,
  Loader2,
  ExternalLink,
  Trash2,
  Edit,
} from "lucide-react";
import { projectsAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const Projects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "",
    config: {
      connectionString: "",
      url: "",
      anonKey: "",
      serviceAccount: null
    }
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await projectsAPI.getProjects();
      setProjects(response.data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('config.')) {
      const configKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        config: {
          ...prev.config,
          [configKey]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.type) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await projectsAPI.createProject(formData);
      toast.success('Project created successfully');
      setFormData({
        name: "",
        description: "",
        type: "",
        config: {
          connectionString: "",
          url: "",
          anonKey: "",
          serviceAccount: null
        }
      });
      setShowForm(false);
      await loadProjects();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      await projectsAPI.deleteProject(projectId);
      toast.success('Project deleted successfully');
      await loadProjects();
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const getConnectionStringPlaceholder = (type) => {
    switch (type) {
      case 'postgres':
      case 'neondb':
        return 'postgresql://user:password@host:5432/database';
      case 'supabase':
        return 'https://your-project.supabase.co';
      case 'mongodb':
        return 'mongodb+srv://user:password@cluster.mongodb.net/database';
      case 'firebase':
        return 'firebase://project-id:api-key@auth-domain/storage-bucket';
      default:
        return 'Enter connection details';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Folder className="text-blue-600" />
          Projects
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <PlusCircle size={18} />
          {showForm ? "Cancel" : "New Project"}
        </button>
      </div>

      {/* Project Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl shadow space-y-4"
        >
          <div>
            <label className="block text-sm font-medium mb-1">
              Project Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. User Management"
              className="w-full border rounded-lg p-2"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Short description..."
              className="w-full border rounded-lg p-2"
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Database Type *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full border rounded-lg p-2"
              required
            >
              <option value="">-- Choose Database --</option>
              <option value="postgres">PostgreSQL</option>
              <option value="neondb">NeonDB</option>
              <option value="supabase">Supabase</option>
              <option value="mongodb">MongoDB</option>
              <option value="firebase">Firebase</option>
            </select>
          </div>

          {/* Connection Configuration */}
          {formData.type && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold flex items-center gap-2">
                <Key size={16} />
                Connection Configuration
              </h3>
              
              {formData.type === 'supabase' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Supabase URL *
                    </label>
                    <input
                      type="url"
                      name="config.url"
                      value={formData.config.url}
                      onChange={handleChange}
                      placeholder="https://your-project.supabase.co"
                      className="w-full border rounded-lg p-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Anon Key *
                    </label>
                    <input
                      type="text"
                      name="config.anonKey"
                      value={formData.config.anonKey}
                      onChange={handleChange}
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      className="w-full border rounded-lg p-2"
                      required
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Connection String *
                  </label>
                  <input
                    type="text"
                    name="config.connectionString"
                    value={formData.config.connectionString}
                    onChange={handleChange}
                    placeholder={getConnectionStringPlaceholder(formData.type)}
                    className="w-full border rounded-lg p-2"
                    required
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Create Project"}
          </button>
        </form>
      )}

      {/* Project List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex justify-center py-8">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : projects.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <Folder className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500">No projects created yet.</p>
            <p className="text-gray-400 text-sm">Create your first project to get started.</p>
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="bg-white p-6 rounded-xl shadow space-y-3 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-semibold">{project.name}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Implement edit functionality
                    }}
                    className="text-gray-400 hover:text-blue-600 p-1"
                    title="Edit project"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(project.id);
                    }}
                    className="text-gray-400 hover:text-red-600 p-1"
                    title="Delete project"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <p className="text-gray-600 text-sm">{project.description || 'No description'}</p>
              
              <div className="flex items-center gap-2 text-sm">
                <Database size={16} className="text-blue-600" />
                <span className="uppercase font-medium">{project.type}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  project.status === 'connected' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {project.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </div>
                <button
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm"
                >
                  <ExternalLink size={14} />
                  Open
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Projects;
