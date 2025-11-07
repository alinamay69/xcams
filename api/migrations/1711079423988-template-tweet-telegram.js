const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  TELEGRAM_TWEET_VIDEO_TEMPLATE: 'telegramTweetVideoTemplate',
  TELEGRAM_TWEET_GALLERY_TEMPLATE: 'telegramTweetGalleryTemplate',
  TELEGRAM_TWEET_STREAM_TEMPLATE: 'telegramTweetStreamTemplate'
};

const settings = [
  {
    key: SETTING_KEYS.TELEGRAM_TWEET_VIDEO_TEMPLATE,
    value: `Check my latest video at https://${process.env.DOMAIN}/profile/[[USERNAME]]`,
    name: 'Template to post video content to channel.',
    description: 'Template when post video content to channel Telegram. Support [[USERNAME]] is modelusername, [[VIDEO_ID]] is friendly name of video, [[VIDEO_DESCRIPTION]] is video description, [[VIDEO_NAME]] is video name. Consider that maximum total characters to post is 280',
    public: false,
    group: 'telegram',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.TELEGRAM_TWEET_GALLERY_TEMPLATE,
    value: `Check my latest gallery at https://${process.env.DOMAIN}/profile/[[USERNAME]]`,
    name: 'Template to post gallery content to channel.',
    description: 'Template when post gallery content to channel Telegram. Support [[USERNAME]] is modelusername, [[GALLERY_ID]] is id of gallery, [[GALLERY_DESCSCRIPTION]] is gallery description, [[GALLERY_NAME]] is gallery name. Consider that maximum total characters to post is 280',
    public: false,
    group: 'telegram',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.TELEGRAM_TWEET_STREAM_TEMPLATE,
    value: `Join my stream at https://${process.env.DOMAIN}/profile/[[USERNAME]]`,
    name: 'Template to post stream content to channel.',
    description: 'Template when post stream content to channel Telegram. Support [[USERNAME]] is modelusername. Consider that maximum total characters to post is 280',
    public: false,
    group: 'telegram',
    editable: true,
    type: 'text'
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
