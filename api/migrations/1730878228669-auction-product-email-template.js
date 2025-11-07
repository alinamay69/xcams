/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const { readdirSync } = require('fs');
const { readFileSync } = require('fs');
const { join, parse } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');

const templateMap = {
  'new-auction-product': {
    name: 'New auction product',
    subject: 'New auction product',
    desc: 'Notification email will be sent to all users email after model upload new auction product'
  },
  'new-bidding-product-auction-user': {
    name: 'New bidding auction product',
    subject: 'New bidding auction product',
    desc: 'Notification email will be sent to users who have bidded for auction product after new bid success'
  },
  'new-bidding-product-auction-performer': {
    name: 'New bidding auction product',
    subject: 'New bidding auction product',
    desc: 'Notification email will be sent to model after his/her auction product have a new bidding'
  },
  'user-auction-product-winner': {
    name: 'Auction product winner',
    subject: 'Auction product winner',
    desc: 'Notification email will be sent to user after he/she win a auction product by bidding'
  },
  'performer-auction-product-winner': {
    name: 'Auction product winner',
    subject: 'Auction product winner',
    desc: 'Notification email will be sent to model after his/her auction product was ended and have a winner'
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

  // layout file
  const defaultLayout = await DB.collection(COLLECTION.EMAIL_TEMPLATE).findOne({
    key: 'layouts/default'
  });
  if (!defaultLayout) {
    const layoutFile = readFileSync(join(TEMPLATE_DIR, 'layouts/default.html')).toString();
    await DB.collection(COLLECTION.EMAIL_TEMPLATE).insertOne({
      key: 'layouts/default',
      content: layoutFile,
      name: 'Default layout',
      description: 'Default layout, template content will be replaced by [[BODY]]',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  next();
};

module.exports.down = function down(next) {
  next();
};
