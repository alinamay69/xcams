const { DB, COLLECTION } = require('./lib');

module.exports.up = async function (next) {
  const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
    key: 'minPriceSnapchatSubscription'
  });
  if (!checkKey) {
    // eslint-disable-next-line no-await-in-loop
    await DB.collection(COLLECTION.SETTING).insertOne({
      key: 'minPriceSnapchatSubscription',
      value: 100,
      name: 'Min price Snapchat Subscription',
      description: 'Min price model can set for monthly snapchat subscription',
      public: true,
      group: 'snapchat',
      editable: true,
      type: 'number',
      createdAt: new Date(),
      updatedAt: new Date(),
      meta: {
        min: 1,
        step: 1
      }
    });
  }
  next();
};

module.exports.down = function (next) {
  next();
};