/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { readFileSync } = require('fs');
const { join, parse } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');

module.exports.up = async function up(next) {
  const file = 'notify-when-admin-deletes-reported-video.html';
  const content = readFileSync(join(TEMPLATE_DIR, file)).toString();
  const key = parse(file).name;
  const exist = await DB.collection(COLLECTION.EMAIL_TEMPLATE).findOne({ key });
  if (!exist) {
    await DB.collection(COLLECTION.EMAIL_TEMPLATE).insertOne({
      key,
      content,
      subject: 'Video Violations',
      name: 'Delete reported content',
      description: 'An email notification will be sent to the model after the admin deletes the video reported by the user',
      layout: 'layouts/default',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
