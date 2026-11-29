import { DataTypes } from 'sequelize';
import sequelize from '../config/postgres.js';


const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'customers',
      key: 'id'
    }
  },
  invoice_number: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  invoice_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled'),
    defaultValue: 'draft'
  },
  total_amount: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  amount_paid: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  balance_due: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  terms: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'invoices',
  timestamps: false,
  hooks: {
    beforeUpdate: (invoice) => {
      invoice.updated_at = new Date();
      
      // Auto-update status based on balance
      if (invoice.balance_due <= 0 && invoice.status !== 'cancelled') {
        invoice.status = 'paid';
      } else if (invoice.due_date < new Date() && invoice.balance_due > 0) {
        invoice.status = 'overdue';
      }
    },
    beforeCreate: (invoice) => {
      // Set due date if not provided (default to 30 days)
      if (!invoice.due_date) {
        const invoiceDate = new Date(invoice.invoice_date);
        invoiceDate.setDate(invoiceDate.getDate() + 30);
        invoice.due_date = invoiceDate;
      }
    }
  },
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['customer_id']
    },
    {
      fields: ['invoice_number']
    },
    {
      fields: ['status']
    }
  ]
});

// Static method to generate next invoice number
Invoice.generateInvoiceNumber = async function(userId) {
  const lastInvoice = await this.findOne({
    where: { user_id: userId },
    order: [['created_at', 'DESC']]
  });

  if (!lastInvoice) {
    return 'INV-0001';
  }

  const lastNumber = parseInt(lastInvoice.invoice_number.split('-')[1]);
  return `INV-${String(lastNumber + 1).padStart(4, '0')}`;
};

// Instance method to add payment
Invoice.prototype.addPayment = async function(amount) {
  const newAmountPaid = parseFloat(this.amount_paid) + parseFloat(amount);
  const newBalanceDue = parseFloat(this.total_amount) - newAmountPaid;

  await this.update({
    amount_paid: newAmountPaid,
    balance_due: newBalanceDue
  });

  return this;
};

export default Invoice;