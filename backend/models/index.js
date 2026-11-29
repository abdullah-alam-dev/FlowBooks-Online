import sequelize from '../config/postgres.js';
import User from './User.js';
import ChartOfAccount from './ChartofAccount.js';
import Vendor from './Vendor.js';
import ProductService from './ProductService.js';
import Invoice from './Invoice.js';
import InvoiceItem from './InvoiceItem.js';
import Transaction from './Transaction.js';
import TransactionEntry from './TransactionEntry.js';
import Customer from './Customer.js';


// Associations setup
const defineAssociations = () => {
  User.hasMany(ChartOfAccount, { foreignKey: 'user_id', onDelete: 'CASCADE' });
  User.hasMany(Customer, { foreignKey: 'user_id', onDelete: 'CASCADE' });
  User.hasMany(Vendor, { foreignKey: 'user_id', onDelete: 'CASCADE' });
  User.hasMany(ProductService, { foreignKey: 'user_id', onDelete: 'CASCADE' });
  User.hasMany(Invoice, { foreignKey: 'user_id', onDelete: 'CASCADE' });
  User.hasMany(Transaction, { foreignKey: 'user_id', onDelete: 'CASCADE' });

  ChartOfAccount.belongsTo(User, { foreignKey: 'user_id' });
  ChartOfAccount.hasMany(TransactionEntry, { foreignKey: 'account_id' });
  // … continue all your associations here
};

defineAssociations();

export {
  sequelize,
  User,
  ChartOfAccount,
  Customer,
  Vendor,
  ProductService,
  Invoice,
  InvoiceItem,
  Transaction,
  TransactionEntry
};
