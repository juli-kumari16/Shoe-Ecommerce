import express from 'express';
import { signup, login, getAllUsers } from '../controllers/authController.js';

const router = express.Router();

// Public Auth Endpoints
router.post('/signup', signup);
router.post('/login', login);

// Admin Users List Endpoint
router.get('/users', getAllUsers);

export default router;
