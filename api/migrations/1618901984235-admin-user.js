const { DB, COLLECTION, encryptPassword, generateSalt } = require('./lib');

const defaultPassword = 'adminadmin';

async function createAuth(newUser, userId, type = 'email') {
  const salt = generateSalt();
  const authCheck = await DB.collection(COLLECTION.AUTH).findOne({
    type,
    source: 'user',
    sourceId: userId
  });
  if (!authCheck) {
    await DB.collection(COLLECTION.AUTH).insertOne({
      type,
      source: 'user',
      sourceId: userId,
      salt,
      value: encryptPassword(defaultPassword, salt),
      key: type === 'email' ? newUser.email : newUser.username
    });
  }
}

module.exports.up = async function up(next) {
  const users = [
    {
      firstName: 'Admin',
      lastName: 'Admin',
      email: `admin@${process.env.DOMAIN || 'example.com'}`,
      username: 'admin',
      roles: ['admin'],
      status: 'active',
      emailVerified: true
    }
  ];

  await Promise.all(users.map(async (u) => {
    const user = await DB.collection(COLLECTION.USER).findOne({
      $or: [
        { email: u.email.toLowerCase() },
        { username: u.username }
      ]
    });
  
    if (user) {
      // eslint-disable-next-line no-console
      console.log('Admin account have been existed');
    }
  }));

  // eslint-disable-next-line no-restricted-syntax
  for (const newUser of users) {
    // eslint-disable-next-line no-console
    console.log(`Seeding ${newUser.username}`)
    // eslint-disable-next-line no-await-in-loop
    const userId = await DB.collection(COLLECTION.USER).insertOne({
      ...newUser,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    // eslint-disable-next-line no-await-in-loop
    await createAuth(newUser, userId.insertedId, 'email');
    // eslint-disable-next-line no-await-in-loop
    await createAuth(newUser, userId.insertedId, 'username');
  }
  next();
}

module.exports.down = function down(next) {
  next();
}
