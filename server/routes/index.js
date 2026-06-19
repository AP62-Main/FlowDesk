const express = require('express');
const authRoutes = require('./authRoutes');
const clientRoutes = require('./clientRoutes');
const projectRoutes = require('./projectRoutes');
const invoiceRoutes = require('./invoiceRoutes');
const leadRoutes = require('./leadRoutes');
const fileRoutes = require('./fileRoutes');
const revisionRoutes = require('./revisionRoutes');
const notificationRoutes = require('./notificationRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const calendarRoutes = require('./calendarRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const timeEntryRoutes = require('./timeEntryRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/clients', clientRoutes);
router.use('/projects', projectRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/leads', leadRoutes);
router.use('/files', fileRoutes);
router.use('/revisions', revisionRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/calendar', calendarRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/time-entries', timeEntryRoutes);

module.exports = router;
