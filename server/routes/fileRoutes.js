const express = require('express');
const {
  getFiles,
  getFile,
  uploadFile,
  uploadVersion,
  deliverFile,
  logDownload,
  addComment,
  deleteFile,
  getClientFiles,
} = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { isFreelancer, isClient } = require('../middleware/roleCheck');
const { uploadProjectFile } = require('../middleware/upload');

const router = express.Router();

router.use(protect);

router.get('/portal/all', isClient, getClientFiles);
router.post('/:id/download', logDownload);

router.use(isFreelancer);

router.route('/').get(getFiles);
router.post('/upload', uploadProjectFile, uploadFile);
router.route('/:id').get(getFile).delete(deleteFile);
router.post('/:id/version', uploadProjectFile, uploadVersion);
router.post('/:id/deliver', deliverFile);
router.post('/:id/comments', addComment);

module.exports = router;
