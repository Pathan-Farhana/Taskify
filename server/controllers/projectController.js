const Project = require('../models/Project');
const Task = require('../models/Task');

const getProjects = async (req, res) => {
  try {
    const criteria = { $or: [{ owner: req.user.id }, { members: req.user.id }] };
    const query = req.user.role === 'admin' ? {} : criteria;
    const projects = await Project.find(query)
      .populate('owner', '-password')
      .populate('members', '-password')
      .lean();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch projects' });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description, color, memberIds = [] } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await Project.create({
      name,
      description,
      color: color || '#3b82f6',
      owner: req.user.id,
      members: memberIds,
    });

    const saved = await Project.findById(project._id)
      .populate('owner', '-password')
      .populate('members', '-password')
      .lean();

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create project' });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color, memberIds = [] } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role !== 'admin' && project.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed to update this project' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (color) project.color = color;
    project.members = memberIds;

    await project.save();

    const updated = await Project.findById(project._id)
      .populate('owner', '-password')
      .populate('members', '-password')
      .lean();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update project' });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Task.deleteMany({ project: id });
    await Project.findByIdAndDelete(id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete project' });
  }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };
