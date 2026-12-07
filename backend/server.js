import express from 'express';
import colors from 'colors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
// Unknown API routes get a JSON 404 (not the website)
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Website: when the frontend has been built (frontend/dist, as in the Render
// deploy), serve it from this same server so the browser talks to the API on
// the same origin; any other GET falls back to index.html for client routing.
const websiteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist');
if (fs.existsSync(path.join(websiteDir, 'index.html'))) {
  app.use(express.static(websiteDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(websiteDir, 'index.html'));
  });
} else {
  // Root endpoint (API only)
  app.get('/', (req, res) => {
    res.send('✅ FlowBooks Online ERP API is running...');
  });
}

// ----------------------------
//  Server + Database Startup
// ----------------------------
(async () => {
  try {
    // Login tokens cannot be signed without a secret (register/login would fail)
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not set. Add a long random value to backend/.env');
    }

    // ✅ Connect PostgreSQL
    await sequelize.authenticate(); // <-- CORRECT

    // ✅ Create any missing tables (existing data is never changed; sync() only
    // adds missing tables, ENUM values such as invoice status 'partial', and indexes)
    const models = await import('./models/index.js');
    for (const name of ['User', 'ChartOfAccount', 'Customer', 'Vendor', 'ProductService', 'Invoice', 'InvoiceItem', 'Transaction', 'TransactionEntry']) {
      await models[name].sync();
    }
    // Databases created by older versions made invoice numbers unique across ALL
    // companies, so a second company could never issue INV-0001. Uniqueness is
    // now per company (index on user_id + invoice_number, created by sync above).
    await sequelize.query('ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_invoice_number_key');
    // Same for product/service SKUs (now unique per company via user_id + sku).
    await sequelize.query('ALTER TABLE products_services DROP CONSTRAINT IF EXISTS products_services_sku_key');

    // ✅ Prepare Aria AI assistant (knowledge base + conversation tables)
    await initAria();

    // ✅ Start Server
    const PORT = process.env.PORT || 8080;
    app.listen(PORT, () => {
      console.log(`🚀 Server is running at PORT ${PORT}`.bgYellow);
    });
  } catch (err) {
    console.error(`❌ Startup Error: ${err.message}`);
    process.exit(1);
  }
})();
