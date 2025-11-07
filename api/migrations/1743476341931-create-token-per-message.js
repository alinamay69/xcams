const { DB, COLLECTION } = require('./lib');

const TOKEN_PER_MESSAGE = 'tokenPerMessage';
const setting = {
  key: TOKEN_PER_MESSAGE,
  value: 0,
  name: 'Token per Message',
  description:
    'Number of tokens will be charged when the member send a message.',
  public: true,
  group: 'general',
  editable: true,
  type: 'number',
  meta: {
    min: 0
  },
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
