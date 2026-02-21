const express = require('express');
const router = express.Router();
const { getStatus, fulfillPITF } = require('../controllers/pitfController');
const { protect } = require('../middleware/authMiddleware');

router.get('/status', protect, getStatus);
router.post('/fulfill/:requestId', protect, fulfillPITF);

module.exports = router;
