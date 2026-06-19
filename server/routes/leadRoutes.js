const express = require('express');
const {
  getLeads,
  getLead,
  createLead,
  updateLead,
  updateStage,
  addFollowUp,
  convertToClient,
  deleteLead,
  suggestFollowUp,
  getPipeline,
} = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.get('/pipeline', getPipeline);
router.route('/').get(getLeads).post(createLead);
router.route('/:id').get(getLead).put(updateLead).delete(deleteLead);
router.patch('/:id/stage', updateStage);
router.post('/:id/follow-up', addFollowUp);
router.post('/:id/convert', convertToClient);
router.post('/:id/suggest-followup', suggestFollowUp);

module.exports = router;
