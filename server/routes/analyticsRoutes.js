const express = require('express');
const {
  getOverview,
  getRevenueChart,
  getLeadConversion,
  getProjectProfit,
  getProductivityScore,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.get('/overview', getOverview);
router.get('/revenue', getRevenueChart);
router.get('/leads', getLeadConversion);
router.get('/productivity', getProductivityScore);
router.get('/profit/:projectId', getProjectProfit);

module.exports = router;
