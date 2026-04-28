const express = require('express');
const {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  updateMe,
  deleteMe,
  getMe,
  uploadUserPhoto,
  resizeUserPhoto,
} = require('../controllers/userController');

const authController = require('../controllers/authController');

const router = express.Router();

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.post('/forget-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);
// to protect all routes after this middleware
router.use(authController.protect);

router.get('/me', getMe, getUser);
router.patch('/update-me', uploadUserPhoto, resizeUserPhoto, updateMe);
router.patch('/update-my-password', authController.updateMyPassword);
router.delete('/delete-me', deleteMe);

// to protect all routes after this middleware
router.use(authController.restrictTo('admin', 'lead-guide'));

router.route('/').get(getAllUsers).post(createUser);
router.route('/:id').get(getUser).patch(updateUser).delete(deleteUser);

module.exports = router;
