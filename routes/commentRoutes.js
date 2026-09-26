const router = require('express').Router();
const controller = require('../controllers/commentController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.get('/ticket/:ticketId', controller.getComments);
router.post('/ticket/:ticketId', controller.createComment);

module.exports = router;
