const express=require('express');
const router=express.Router();
const authController=require('./controller');
const { authValidation } = require('../util/validation');

router.post('/register', authValidation.register, authController.register);
router.post('/login', authValidation.login, authController.login);
router.post('/logout', authController.logout);

module.exports=router;