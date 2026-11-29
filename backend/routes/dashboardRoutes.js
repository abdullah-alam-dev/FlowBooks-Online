import express from 'express';
import { authenticate } from '../middlewares/authMiddlewares.js';
import { getDashboardData, getQuickStats } from '../controllers/dashboardController.js';

const dashboardRouter = express.Router();

dashboardRouter.get('/', authenticate, getDashboardData);
dashboardRouter.get('/quick-stats', authenticate, getQuickStats);

export default dashboardRouter;