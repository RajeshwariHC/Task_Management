const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.get('/verify-reset', authController.verifyReset);
router.post('/reset-password', authController.resetPassword);

module.exports = router;
