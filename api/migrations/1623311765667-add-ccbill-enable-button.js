const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  CCBILL_ENABLED: 'ccbillEnabled'
};

const settings = [
  {
    key: SETTING_KEYS.CCBILL_ENABLED,
    value: false,
    name: 'Enable',
    description: 'Enable/Disable CCBill payment gateway',
    type: 'boolean',
    public: true,
    group: 'ccbill',
    editable: true,
    visible: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update ccbill settings');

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
  next();
}

module.exports.down = function down(next) {
  next();
}
