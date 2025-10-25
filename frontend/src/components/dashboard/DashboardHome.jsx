import React from 'react';
import { Link } from 'react-router-dom';
import { Database, FolderOpen, BookOpen, Settings } from 'lucide-react';

const DashboardHome = () => {
  const features = [
    {
      title: 'Projects',
      description: 'Manage your database projects and connections',
      icon: FolderOpen,
      link: '/projects',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Database Interface',
      description: 'Connect and interact with your databases',
      icon: Database,
      link: '/projects',
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Documentation',
      description: 'Learn how to use the DB Manager effectively',
      icon: BookOpen,
      link: '/dashboard/documentation',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Settings',
      description: 'Configure your preferences and account settings',
      icon: Settings,
      link: '/dashboard/settings',
      color: 'bg-yellow-100 text-yellow-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">Welcome to your database management dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Link
              key={index}
              to={feature.link}
              className="block group"
            >
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className={`inline-flex p-3 rounded-lg ${feature.color} mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Getting Started</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">1. Create a Project</h3>
            <p className="text-gray-600 text-sm">Start by creating a new project to organize your database connections.</p>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">2. Connect Database</h3>
            <p className="text-gray-600 text-sm">Add your database connection details to start managing your data.</p>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">3. Manage Tables</h3>
            <p className="text-gray-600 text-sm">Create, edit, and organize your database tables and schemas.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;