const express = require('express');
const router = express.Router();
const {
  getAllRequests,
  createRequest,
  acceptRequest,
  completeRequest,
  getMyRequests,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllRequests);
router.get('/mine', protect, getMyRequests);
router.post('/', protect, createRequest);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/complete', protect, completeRequest);

module.exports = router;
