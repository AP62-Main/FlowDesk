const express = require('express');
const {
  getRevisions,
  getRevision,
  createRevision,
  updateRevision,
  approveRevision,
  addComment,
  deleteRevision,
  clientCreateRevision,
} = require('../controllers/revisionController');
const { protect } = require('../middleware/auth');
const { isFreelancer, isClient } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect);

router.post('/portal/request', isClient, clientCreateRevision);
router.post('/:id/approve', approveRevision);

router.use(isFreelancer);

router.route('/').get(getRevisions).post(createRevision);
router.route('/:id').get(getRevision).put(updateRevision).delete(deleteRevision);
router.post('/:id/comments', addComment);

module.exports = router;
