const templateMigrate = require('../migrations/1678333112679-seed-en-language');

module.exports = async () => {
  await new Promise((resolve) => {
    templateMigrate.up(resolve);
  });
};
