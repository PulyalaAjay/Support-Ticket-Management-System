const router = require('express').Router();
const controller = require('../controllers/ticketController');
const auth = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/roleMiddleware');

router.use(auth);
router.get('/', controller.getTickets);
router.get('/:id', controller.getTicket);
router.post('/', allowRoles('customer'), controller.createTicket);
router.patch('/:id', allowRoles('agent'), controller.updateTicket);
router.delete('/:id', allowRoles('agent'), controller.deleteTicket);

module.exports = router;
