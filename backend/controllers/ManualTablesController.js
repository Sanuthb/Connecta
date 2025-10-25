import { getProjectById, updateProjectById } from './ProjectController.js';

// Add manual tables to a project
export const addManualTables = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tables } = req.body;
    const userId = req.user.id;
    
    if (!tables || !Array.isArray(tables) || tables.length === 0) {
      return res.status(400).json({ error: 'Tables array is required' });
    }
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Initialize manualTables if it doesn't exist
    if (!project.manualTables) {
      project.manualTables = [];
    }
    
    // Add new tables (avoid duplicates)
    const existingTables = new Set(project.manualTables);
    const newTables = tables.filter(table => !existingTables.has(table));
    
    if (newTables.length === 0) {
      return res.json({ 
        message: 'All tables already exist',
        tables: project.manualTables 
      });
    }
    
    // Add new tables
    project.manualTables = [...project.manualTables, ...newTables];
    
    // Update project
    updateProjectById(projectId, project);
    
    res.json({
      message: `Added ${newTables.length} table(s) successfully`,
      tables: project.manualTables,
      addedTables: newTables
    });
  } catch (error) {
    console.error('Add manual tables error:', error);
    res.status(500).json({ error: 'Failed to add manual tables' });
  }
};

// Get manual tables for a project
export const getManualTables = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const manualTables = project.manualTables || [];
    
    res.json({
      tables: manualTables,
      count: manualTables.length
    });
  } catch (error) {
    console.error('Get manual tables error:', error);
    res.status(500).json({ error: 'Failed to get manual tables' });
  }
};

// Remove manual table from a project
export const removeManualTable = async (req, res) => {
  try {
    const { projectId, tableName } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (!project.manualTables) {
      return res.status(404).json({ error: 'No manual tables found' });
    }
    
    // Remove the table
    const initialLength = project.manualTables.length;
    project.manualTables = project.manualTables.filter(table => table !== tableName);
    
    if (project.manualTables.length === initialLength) {
      return res.status(404).json({ error: 'Table not found in manual tables' });
    }
    
    // Update project
    updateProjectById(projectId, project);
    
    res.json({
      message: `Removed table "${tableName}" successfully`,
      tables: project.manualTables
    });
  } catch (error) {
    console.error('Remove manual table error:', error);
    res.status(500).json({ error: 'Failed to remove manual table' });
  }
};

// Clear all manual tables for a project
export const clearManualTables = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;
    
    // Get project and validate access
    const project = await getProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.userId.toString() !== userId.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const clearedCount = project.manualTables ? project.manualTables.length : 0;
    project.manualTables = [];
    
    // Update project
    updateProjectById(projectId, project);
    
    res.json({
      message: `Cleared ${clearedCount} manual table(s) successfully`,
      tables: []
    });
  } catch (error) {
    console.error('Clear manual tables error:', error);
    res.status(500).json({ error: 'Failed to clear manual tables' });
  }
};
