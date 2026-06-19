const express = require('express');
const {
  getTimeEntries,
  startTimer,
  stopTimer,
  createEntry,
  deleteEntry,
  getActiveTimer,
} = require('../controllers/timeEntryController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.get('/', getTimeEntries);
router.get('/active', getActiveTimer);
router.post('/start', startTimer);
router.post('/:id/stop', stopTimer);
router.post('/', createEntry);
router.delete('/:id', deleteEntry);

module.exports = router;
