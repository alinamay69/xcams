const {
  DB, COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  const check = await DB.collection(COLLECTION.SETTING).findOne({
    key: 'logoStream'
  });

  if (!check) {
    await DB.collection(COLLECTION.SETTING).insertOne({
      key: 'logoStream',
      value: '',
      name: 'Watermark stream',
      description: 'Upload watermark for stream. File should be png file, small size, it is about 50px to 100px of width',
      public: true,
      group: 'watermark',
      editable: true,
      meta: {
        upload: true,
        image: true
      }
    });
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
