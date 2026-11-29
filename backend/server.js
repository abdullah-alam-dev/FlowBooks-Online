import express from 'express';
import colors from 'colors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';

// Import database 
import sequelize from './config/postgres.js';

// Environment variables
dotenv.config();

// Initialize express app
const app = express();

// Middlwares
app.use(morgan('dev'));
app.use(express.json());
// Allowed website origins: local dev, plus the deployed frontend (CORS_ORIGIN list and/or FRONTEND_HOST).
const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean),
  ...(process.env.FRONTEND_HOST ? [`https://${process.env.FRONTEND_HOST}`] : []),
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(cookieParser());

// Import routes
import accountsRoutes from './routes/accountRoutes.js';
import customersRoutes from './routes/customerRoutes.js';
import invoicesRoutes from './routes/invoiceRoutes.js';
import reportsRoutes from './routes/reportRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import userRoutes from './routes/userRoutes.js'
import ariaRoutes from './routes/ariaRoutes.js';
import { initAria } from './controllers/ariaController.js';

// Route monitoring
app.use('/api/v1/accounts', accountsRoutes);
app.use('/api/v1/customers', customersRoutes);
app.use('/api/v1/invoices', invoicesRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/aria', ariaRoutes);
// Root endpoint
app.get('/', (req, res) => {
  res.send('✅ FlowBooks Online ERP API is running...');
});

// ----------------------------
//  Server + Database Startup
// ----------------------------
(async () => {
  try {
    // ✅ Connect PostgreSQL
    await sequelize.authenticate(); // <-- CORRECT

    // ✅ Create any missing tables (existing tables and data are never changed)
    const models = await import('./models/index.js');
    for (const name of ['User', 'ChartOfAccount', 'Customer', 'Vendor', 'ProductService', 'Invoice', 'InvoiceItem', 'Transaction', 'TransactionEntry']) {
      await models[name].sync();
    }

    // ✅ Prepare Aria AI assistant (knowledge base + conversation tables)
    await initAria();

    // ✅ Start Server
    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
      console.log(`🚀 Server is running at PORT ${PORT}`.bgYellow);
    });
  } catch (err) {
    console.error(`❌ Startup Error: ${err.message}`);
    process.exit(1);
  }
})();
