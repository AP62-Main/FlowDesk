const express = require('express');
const {
  getStats,
  globalSearch,
  draftEmail,
  generateContract,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.get('/stats', getStats);
router.get('/search', globalSearch);
router.post('/ai/email', draftEmail);
router.post('/ai/contract', generateContract);

module.exports = router;
