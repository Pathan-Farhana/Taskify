const Task = require('../models/Task');
const Project = require('../models/Project');

const getTasks = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.$or = [{ assignee: req.user.id }, { createdBy: req.user.id }];
    }
    if (req.query.projectId) {
      filter.project = req.query.projectId;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    const tasks = await Task.find(filter)
      .populate('project')
      .populate('assignee', '-password')
      .populate('createdBy', '-password')
      .lean();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assigneeId, priority, status, dueDate } = req.body;
    if (!title || !projectId) {
      return res.status(400).json({ message: 'Title and project are required' });
    }

    const project = await Project.findById(projectId).lean();
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // if (assigneeId && project.members.map((m) => m.toString()).indexOf(assigneeId) === -1 && project.owner.toString() !== assigneeId) {
    //   return res.status(400).json({ message: 'Assignee must be a member of the project' });
    // }

    if (assigneeId && assigneeId !== '') {
      const memberIds = project.members.map((m) => m.toString());
      const isOwner = project.owner.toString() === assigneeId;
      const isMember = memberIds.includes(assigneeId);
      if (!isOwner && !isMember) {
        return res.status(400).json({ message: 'Assignee must be a member of the project' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignee: assigneeId || null,
      createdBy: req.user.id,
      priority: priority || 'medium',
      status: status || 'todo',
      dueDate: dueDate || null,
    });

    const saved = await Task.findById(task._id)
      .populate('project')
      .populate('assignee', '-password')
      .populate('createdBy', '-password')
      .lean();

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create task' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, assigneeId, priority, status, dueDate } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin') {
      const isOwner = task.createdBy.toString() === req.user.id;
      const isAssignee = task.assignee && task.assignee.toString() === req.user.id;
      if (!isOwner && !isAssignee) {
        return res.status(403).json({ message: 'Not allowed to update this task' });
      }
    }

    if (assigneeId) {
      const project = await Project.findById(task.project).lean();
      if (project && project.members.map((m) => m.toString()).indexOf(assigneeId) === -1 && project.owner.toString() !== assigneeId) {
        return res.status(400).json({ message: 'Assignee must be a member of the project' });
      }
      task.assignee = assigneeId;
    }
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();

    const updated = await Task.findById(task._id)
      .populate('project')
      .populate('assignee', '-password')
      .populate('createdBy', '-password')
      .lean();

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed to delete this task' });
    }

    await Task.findByIdAndDelete(id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
