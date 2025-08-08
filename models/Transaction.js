const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  MerchantRequestID: {
    type: String,
    required: true,
    unique: true,
  },
  CheckoutRequestID: {
    type: String,
    required: true,
    unique: true,
  },
  ResponseCode: {
    type: String,
  },
  CustomerMessage: { type: String },
  status: { 
    type: String, 
    default: 'Pending' 
  },
  Amount: { type: Number },
  PhoneNumber: { type: String },
  AccountReference: { type: String },
  MpesaReceiptNumber: { type: String },
  ResultCode: { type: String },
  ResultDesc: { type: String },
  TransactionDate: { type: Date },
}, { timestamps: true}); // `timestamps: true` adds `createdAt` and `updatedAt` fields automatically

module.exports = mongoose.model('Transaction', transactionSchema);
