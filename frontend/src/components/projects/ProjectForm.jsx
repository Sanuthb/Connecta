import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectsAPI } from '../../services/api';
import { Database, X, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const ProjectForm = ({ project = null }) => {
  const [formData, setFormData] = useState({
    name: project?.name || '',
    dbType: project?.dbType || 'postgres',
    config: project?.config || {
      connectionString: '',
      url: '',
      anonKey: '',
      serviceAccount: '',
      dbName: '',
      schema: 'public'
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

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
    setLoading(true);

    try {
      if (project) {
        await projectsAPI.updateProject(project.id, formData);
        toast.success('Project updated successfully');
      } else {
        await projectsAPI.createProject(formData);
        toast.success('Project created successfully');
      }
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  const renderDatabaseConfig = () => {
    switch (formData.dbType) {
      case 'postgres':
      case 'neondb':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Connection String
              </label>
              <input
                type="text"
                name="config.connectionString"
                value={formData.config.connectionString}
                onChange={handleChange}
                placeholder="postgresql://user:password@host:port/database"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schema (optional)
              </label>
              <input
                type="text"
                name="config.schema"
                value={formData.config.schema}
                onChange={handleChange}
                placeholder="public"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </>
        );

      case 'mongodb':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Connection String
              </label>
              <input
                type="text"
                name="config.connectionString"
                value={formData.config.connectionString}
                onChange={handleChange}
                placeholder="mongodb://localhost:27017"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Database Name (optional)
              </label>
              <input
                type="text"
                name="config.dbName"
                value={formData.config.dbName}
                onChange={handleChange}
                placeholder="myDatabase"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </>
        );

      case 'supabase':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Supabase URL
              </label>
              <input
                type="url"
                name="config.url"
                value={formData.config.url}
                onChange={handleChange}
                placeholder="https://your-project.supabase.co"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Anon Key
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="config.anonKey"
                  value={formData.config.anonKey}
                  onChange={handleChange}
                  placeholder="Your anon key"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </>
        );

      case 'firebase':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Account JSON
            </label>
            <textarea
              name="config.serviceAccount"
              value={formData.config.serviceAccount}
              onChange={handleChange}
              placeholder='{ "type": "service_account", ... }'
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              required
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {project ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="My Database Project"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Database Type
            </label>
            <select
              name="dbType"
              value={formData.dbType}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="postgres">PostgreSQL</option>
              <option value="neondb">Neon DB</option>
              <option value="mongodb">MongoDB</option>
              <option value="supabase">Supabase</option>
              <option value="firebase">Firebase</option>
            </select>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Database Configuration</h3>
            {renderDatabaseConfig()}
          </div>

          <div className="flex space-x-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {project ? 'Updating...' : 'Creating...'}
                </div>
              ) : (
                <>
                  <Database className="w-4 h-4 mr-2" />
                  {project ? 'Update Project' : 'Create Project'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
