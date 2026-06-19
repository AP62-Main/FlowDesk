const express = require('express');
const {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  sendInvoice,
  markPaid,
  addPartialPayment,
  getInvoicePDF,
  sendReminder,
  getClientInvoices,
} = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');
const { isFreelancer, isClient } = require('../middleware/roleCheck');

const router = express.Router();

router.use(protect);

router.get('/portal/all', isClient, getClientInvoices);
router.get('/:id/pdf', getInvoicePDF);

router.use(isFreelancer);

router.route('/').get(getInvoices).post(createInvoice);
router.route('/:id').get(getInvoice).put(updateInvoice).delete(deleteInvoice);
router.post('/:id/send', sendInvoice);
router.post('/:id/mark-paid', markPaid);
router.post('/:id/payments', addPartialPayment);
router.post('/:id/reminder', sendReminder);

module.exports = router;
