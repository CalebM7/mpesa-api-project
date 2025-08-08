const Transaction = require('../models/Transaction');

const callbackHandler = async (req, res) => {
    try {
        const callbackData = req.body;
        console.log('----CALLBACK DATA----');
        console.log(JSON.stringify(callbackData, null, 2));

        // Check if the callback data is valid
        if (!callbackData.Body || !callbackData.Body.stkCallback) {
            console.error('Invalid callback data');
            return res.status(400).json({ message: 'Invalid callback data' });
        }

        const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = callbackData.Body.stkCallback;

        // Check the result code
        if (ResultCode === 0) {
            // Transaction was successful
            const { Item } = CallbackMetadata;
            const phoneNumber = Item.find(item => item.Name === 'PhoneNumber').Value;
            const amount = Item.find(item => item.Name === 'Amount').Value;
            const mpesaReceiptNumber = Item.find(item => item.Name === 'MpesaReceiptNumber').Value;
            const transactionDate = Item.find(item => item.Name === 'TransactionDate').Value;

            // Create a new transaction object
            const transaction = new Transaction({
                MerchantRequestID,
                CheckoutRequestID,
                ResultCode,
                ResultDesc,
                amount,
                mpesaReceiptNumber,
                phoneNumber,
                transactionDate
            });

            // Save the transaction to the database
            await transaction.save();

            console.log('Transaction saved successfully');
            res.status(200).json({ message: 'Transaction saved successfully' });
        } else {
            // Transaction was not successful
            console.error(ResultDesc);
            res.status(400).json({ message: ResultDesc });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = callbackHandler;