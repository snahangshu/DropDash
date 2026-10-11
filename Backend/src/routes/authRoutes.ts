import express from 'express';
import { registerUser, authUser, getUserProfile, sendOtp, verifyOtp } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/profile', protect, getUserProfile);

export default router;
