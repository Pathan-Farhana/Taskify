const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const { getProjects, createProject, updateProject, deleteProject } = require('../controllers/projectController');

router.get('/', verifyToken, getProjects);
router.post('/', verifyToken, isAdmin, createProject);
router.put('/:id', verifyToken, updateProject);
router.delete('/:id', verifyToken, isAdmin, deleteProject);

module.exports = router;
