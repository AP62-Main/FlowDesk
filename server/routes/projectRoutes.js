const express = require('express');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  updateStatus,
  updateProgress,
  reorderKanban,
  deleteProject,
  getClientProjects,
  getClientProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { isFreelancer, isClient } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect);

router.get('/portal/all', isClient, getClientProjects);
router.get('/portal/:id', isClient, getClientProject);

router.use(isFreelancer);

router.route('/').get(getProjects).post(createProject);
router.put('/kanban/reorder', reorderKanban);
router.route('/:id').get(getProject).put(updateProject).delete(deleteProject);
router.patch('/:id/status', updateStatus);
router.patch('/:id/progress', updateProgress);

module.exports = router;
