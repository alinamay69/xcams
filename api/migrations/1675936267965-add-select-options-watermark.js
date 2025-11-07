const {
  DB, COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
    key: 'watermarkUseImage'
  });
  const check = await DB.collection(COLLECTION.SETTING).findOne({
    key: 'watermarkFile'
  });
  if (!checkKey) {
    // eslint-disable-next-line no-await-in-loop
    await DB.collection(COLLECTION.SETTING).insertOne({
      key: 'watermarkUseImage',
      value: false,
      name: 'Use image to watermark',
      description: 'Enable to use watermark photo instead of text. Image watermark should be small, max ~250px of width',
      public: false,
      group: 'watermark',
      editable: true,
      type: 'boolean'
    });
  }
  if (!check) {
    await DB.collection(COLLECTION.SETTING).insertOne({
      key: 'watermarkFile',
      value: '',
      name: 'Watermark file',
      description: 'Upload watermark file or enter absolute path to the file. File watermark should be png file, small size, it is about 50px to 100px of width',
      public: false,
      group: 'watermark',
      editable: true,
      type: 'text',
      meta: {
        upload: true,
        file: true,
        absolutePath: true
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
