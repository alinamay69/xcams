/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { readdirSync } = require('fs');
const { readFileSync } = require('fs');
const { join, parse } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');

const templateMap = {
  'new-user-snapchat-subscription-notify-admin': {
    name: 'Notify once a user subscribe a model snapchat to admin',
    subject: 'New Snapchat Subscription Notification',
    desc: 'Email notification to admin when user subscribe a model snapchat'
  },
  'send-user-performer-snapchat-id': {
    name: 'Send performer snapchat id email to user',
    subject: 'Performer Snapchat ID',
    desc: 'Email notification to user when subscribe performer snapchat'
  },
  'performer-new-snapchat-subscription': {
    name: 'New snapchat subscription email to performer',
    subject: 'New Snapchat Subscription',
    desc: 'Email notification to performer when having new snapchat subscriber'
  }
};

module.exports.up = async function up(next) {
  const files = readdirSync(TEMPLATE_DIR).filter((f) => f.includes('.html'));
  for (const file of files) {
    const content = readFileSync(join(TEMPLATE_DIR, file)).toString();
    const key = parse(file).name;
    const exist = await DB.collection(COLLECTION.EMAIL_TEMPLATE).findOne({ key });
    if (!exist) {
      templateMap[key] && await DB.collection(COLLECTION.EMAIL_TEMPLATE).insertOne({
        key,
        content,
        subject: templateMap[key].subject,
        name: templateMap[key].name,
        description: templateMap[key].desc,
        layout: 'layouts/default',
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log('Snapchat subcrption email template migrate done');
  next();
};

module.exports.down = function down(next) {
  next();
};
