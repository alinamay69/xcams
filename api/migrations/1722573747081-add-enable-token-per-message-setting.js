const { DB, COLLECTION } = require('./lib');

const ENABLE_TOKEN_PER_MESSAGE = 'enableTokenPerMessage';
const setting = {
  key: ENABLE_TOKEN_PER_MESSAGE,
  value: false,
  name: 'Enable token per message',
  description: 'Enable/Disable token per message feature.',
  public: true,
  group: 'general',
  editable: true,
  type: 'boolean',
  visible: true
};
module.exports.up = async (next) => {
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
  next();
};
module.exports.down = (next) => {
  next();
};