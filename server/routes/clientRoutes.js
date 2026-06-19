const express = require('express');
const {
  getClients,
  getClient,
  createClient,
  updateClient,
  archiveClient,
  deleteClient,
  addCommunicationLog,
  getCommunicationLogs,
  getClientStats,
} = require('../controllers/clientController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.route('/').get(getClients).post(createClient);
router.route('/:id').get(getClient).put(updateClient).delete(deleteClient);
router.put('/:id/archive', archiveClient);
router.post('/:id/logs', addCommunicationLog);
router.get('/:id/logs', getCommunicationLogs);
router.get('/:id/stats', getClientStats);

module.exports = router;
