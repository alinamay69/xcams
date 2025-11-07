const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  TELEGRAM_API_ID: 'telegramApiId',
  TELEGRAM_API_HASH: 'telegramApiHash',
  TELEGRAM_BOT_USERNAME: 'telegramBotUsername',
  TELEGRAM_BOT_TOKEN: 'telegramBotToken'
};

const settings = [
  {
    key: SETTING_KEYS.TELEGRAM_API_ID,
    value: '',
    name: 'Telegram Api ID',
    description: 'Go to https://my.telegram.org/ login your account and get id',
    public: false,
    autoload: false,
    group: 'telegram',
    editable: true,
    visible: true
  },
  {
    key: SETTING_KEYS.TELEGRAM_API_HASH,
    value: '',
    name: 'Telegram Api Hash',
    description: 'Go to https://my.telegram.org/ login your account and get api hash',
    public: false,
    autoload: false,
    group: 'telegram',
    editable: true,
    visible: true
  },
  {
    key: SETTING_KEYS.TELEGRAM_BOT_USERNAME,
    value: '',
    name: 'Telegram Bot Admin Username',
    description: 'Provide username bot for model add to channel',
    public: true,
    autoload: true,
    group: 'telegram',
    editable: true,
    visible: true
  },
  {
    key: SETTING_KEYS.TELEGRAM_BOT_TOKEN,
    value: '',
    name: 'Telegram Bot token',
    description: 'Admin bot token',
    public: false,
    autoload: false,
    group: 'telegram',
    editable: true,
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
  console.log('Migrate telegram settings done');
  next();
}

module.exports.down = function down(next) {
  next();
}
