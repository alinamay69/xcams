/* eslint-disable no-console */
const { DB, COLLECTION } = require('./lib');

const keys = {
  TIER_SUBSCRIPTIONS: 'tierSubscriptions',
  ENABLE_TIER_SUBSCRIPTION: 'enableTierSubscription'
}

const settings = [
  {
    key: keys.ENABLE_TIER_SUBSCRIPTION,
    value: false,
    name: 'Enable tier subscription',
    description:
      'If active, system use tier subscription commission and vice versa',
    type: 'boolean',
    public: true,
    group: 'commission',
    editable: true,
    visible: true
  },
  {
    key: keys.TIER_SUBSCRIPTIONS,
    value: [],
    name: 'Tier Subscriptions',
    description: '',
    public: true,
    group: 'commission',
    editable: true,
    type: 'list-tier',
    visible: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate settings');
  // eslint-disable-next-line no-restricted-syntax
  for (const setting of settings) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
      key: setting.key
    });

    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        ...setting,
        type: setting.type || 'text',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-console
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Setting: ${setting.key} exists`);
    }
  }

  // eslint-disable-next-line no-console
  console.log('Migrate settings done');
  next();
}

module.exports.down = function down(next) {
  next();
}