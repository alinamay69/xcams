const { DB, COLLECTION } = require('./lib');

module.exports.up = async function up(next) {
  const PAYOUT_PAYMENT_GATEWAY = 'PAYOUT_PAYMENT_GATEWAY';

  const check = await DB.collection(COLLECTION.SETTING).findOne({
    key: PAYOUT_PAYMENT_GATEWAY
  });

  if (!check) {
    await DB.collection(COLLECTION.SETTING).insertOne({
      key: PAYOUT_PAYMENT_GATEWAY,
      value: ['wire', 'paypal', 'issue_check_us', 'deposit', 'paxum', 'bitpay'],
      name: 'Payout Payment Gateway',
      public: true,
      group: 'general',
      visible: true,
      editable: true,
      type: 'checkbox',
      meta: {
        options: [
          { value: 'wire', label: 'Wire Transfer (Free)' },
          { value: 'paypal', label: 'Paypal' },
          { value: 'issue_check_us', label: 'Issue Check (U.S. Only)' },
          { value: 'deposit', label: 'Direct Deposit' },
          { value: 'paxum', label: 'Paxum' },
          { value: 'bitpay', label: 'Bitpay' }
        ]
      }
    });
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
