const express = require('express');
const { getEvents, updateEvent, createMeeting } = require('../controllers/calendarController');
const { protect } = require('../middleware/auth');
const { isFreelancer } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect, isFreelancer);

router.get('/events', getEvents);
router.put('/events', updateEvent);
router.post('/meetings', createMeeting);

module.exports = router;
