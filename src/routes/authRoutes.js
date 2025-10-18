const { Router } = require('express');
const { register, registerValidators, login, loginValidators } = require('../controllers/authController');
const { authenticate, authorize } = require('../middlewares/auth');

const router = Router();

router.post('/register', registerValidators, register);
router.post('/login', loginValidators, login);

module.exports = router;