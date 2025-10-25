import Project from '../models/Project.js';
import DBManager from '../services/DBManager.js';
import { connection } from './ConnectionController.js';

export const createProject = async (req, res) => {
  try {
    const { name, dbType, config } = req.body;
    const userId = req.user.userId;
    
    if (!name || !dbType || !config) {
      return res.status(400).json({ 
        error: 'Project name, database type, and configuration are required' 
      });
    }
    
    // Check if project name already exists for this user
    const existingProject = await Project.findByUserAndName(userId, name);
    if (existingProject) {
      return res.status(400).json({ 
        error: 'Project name already exists. Please choose a different name.' 
      });
    }
    
    // Create project
    const project = new Project({
      name,
      dbType,
      config,
      userId,
      status: 'pending'
    });
    
    await project.save();
    
    // Test and establish database connection
    try {
      const mockReq = {
        body: { type: dbType, config }
      };
      const mockRes = {
        status: (code) => ({
          json: (data) => {
            if (code === 200) {
              project.connectionId = data.connectionId;
              project.status = 'connected';
              project.save();
            } else {
              project.status = 'error';
              project.errorMessage = data.error;
              project.save();
            }
          }
        })
      };
      
      await connection(mockReq, mockRes);
      
      res.status(201).json({
        message: 'Project created successfully',
        project: {
          id: project._id,
          name: project.name,
          dbType: project.dbType,
          status: project.status,
          createdAt: project.createdAt,
          connectionId: project.connectionId,
          error: project.errorMessage
        }
      });
    } catch (error) {
      project.status = 'error';
      project.errorMessage = error.message;
      await project.save();
      
      res.status(201).json({
        message: 'Project created but connection failed',
        project: {
          id: project._id,
          name: project.name,
          dbType: project.dbType,
          status: project.status,
          createdAt: project.createdAt,
          error: project.errorMessage
        }
      });
    }
  } catch (error) {
    console.error('Create project error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        error: 'Project name already exists. Please choose a different name.' 
      });
    }
    res.status(500).json({ error: 'Failed to create project' });
  }
};

export const getProjects = async (req, res) => {
  try {
    const userId = req.user.userId;
    const userProjects = await Project.findByUser(userId);
    
    const projects = userProjects.map(project => ({
      id: project._id,
      name: project.name,
      dbType: project.dbType,
      status: project.status,
      createdAt: project.createdAt,
      connectionId: project.connectionId,
      publicAPIs: project.publicAPIs.length,
      error: project.errorMessage,
      lastConnected: project.lastConnected
    }));
    
    res.json({ projects });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Failed to get projects' });
  }
};

export const getProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.userId;
    
    const project = await Project.findOne({ _id: projectId, userId, isActive: true });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json({
      project: {
        id: project._id,
        name: project.name,
        dbType: project.dbType,
        status: project.status,
        createdAt: project.createdAt,
        connectionId: project.connectionId,
        publicAPIs: project.publicAPIs,
        error: project.errorMessage,
        lastConnected: project.lastConnected,
        config: project.config
      }
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to get project' });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, config } = req.body;
    const userId = req.user.userId;
    
    const project = await Project.findOne({ _id: projectId, userId, isActive: true });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Update project
    if (name) project.name = name;
    if (config) {
      project.config = config;
      // Re-test connection if config changed
      try {
        const mockReq = {
          body: { type: project.dbType, config }
        };
        const mockRes = {
          status: (code) => ({
            json: (data) => {
              if (code === 200) {
                project.connectionId = data.connectionId;
                project.status = 'connected';
                project.errorMessage = null;
              } else {
                project.status = 'error';
                project.errorMessage = data.error;
              }
            }
          })
        };
        
        await connection(mockReq, mockRes);
      } catch (error) {
        project.status = 'error';
        project.errorMessage = error.message;
      }
    }
    
    await project.save();
    
    res.json({
      message: 'Project updated successfully',
      project: {
        id: project._id,
        name: project.name,
        dbType: project.dbType,
        status: project.status,
        createdAt: project.createdAt,
        connectionId: project.connectionId,
        error: project.errorMessage
      }
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.userId;
    
    const project = await Project.findOne({ _id: projectId, userId, isActive: true });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Remove connection from DBManager
    if (project.connectionId) {
      DBManager.removeConnection(project.connectionId);
    }
    
    // Soft delete project (set isActive to false)
    project.isActive = false;
    await project.save();
    
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
};

// Helper function to get project by ID
export const getProjectById = async (projectId) => {
  return await Project.findById(projectId);
};

// Helper function to update project
export const updateProjectById = async (projectId, updates) => {
  return await Project.findByIdAndUpdate(projectId, updates, { new: true });
};
