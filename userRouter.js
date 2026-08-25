const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
router.post('/register', userController.create);
router.post('/authenticate', userController.authenticate);
router.post('/logout', userController.logout);
router.post('/refreshToken', userController.refreshToken);

module.exports = router;