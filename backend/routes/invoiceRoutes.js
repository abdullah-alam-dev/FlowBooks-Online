import express from 'express';
import { authenticate } from '../middlewares/authMiddlewares.js';
import { createInvoice, getInvoiceById, getInvoices, getInvoiceStats, recordPayment, updateInvoice } from '../controllers/invoicesController.js';


const invoiceRouter = express.Router();

invoiceRouter.get('/', authenticate, getInvoices);
invoiceRouter.get('/stats', authenticate, getInvoiceStats);
invoiceRouter.get('/:id', authenticate, getInvoiceById);
invoiceRouter.post('/', authenticate, createInvoice);
invoiceRouter.put('/:id', authenticate, updateInvoice);
invoiceRouter.post('/:id/payment', authenticate, recordPayment);

export default invoiceRouter;