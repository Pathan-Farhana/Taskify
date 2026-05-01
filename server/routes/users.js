const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const { getUsers } = require('../controllers/userController');

router.get('/', verifyToken, isAdmin, getUsers);

module.exports = router;
