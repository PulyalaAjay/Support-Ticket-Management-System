const router = require('express').Router();
const controller = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const allowRoles = require('../middleware/roleMiddleware');

router.get('/', auth, allowRoles('agent'), controller.getUsers);

module.exports = router;
