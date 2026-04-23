const express = require('express');
const router = express.Router();
const multer = require('multer');
const requestController = require('../controllers/requestController');

const upload = multer({ dest: 'uploads/' });

router.post('/request', upload.single('file'), requestController.createRequest);
router.get('/pending', requestController.getPendingRequests);
router.post('/approve/:id', requestController.approveRequest);
router.post('/reject/:id', requestController.rejectRequest);

module.exports = router;
