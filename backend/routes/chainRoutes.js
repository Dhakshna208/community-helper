const express = require('express');
const router = express.Router();
const { getChainForUser } = require('../controllers/chainController');

router.get('/:userId', getChainForUser);

module.exports = router;
