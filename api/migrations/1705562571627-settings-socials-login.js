const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  TWITTER_LOGIN_ENABLED: 'twitterLoginEnabled',
  TWITTER_CLIENT_ID: 'twitterClientId',
  TWITTER_CLIENT_SECRET: 'twitterClientSecret',
  TWITTER_USER_LOGIN_REDIRECT_URL: 'twitterUserLoginRedirectUrl',
  TWITTER_PERFORMER_LOGIN_REDIRECT_URL: 'twitterPerformerLoginRedirectUrl',

  GOOGLE_LOGIN_ENABLED: 'googleLoginEnabled',
  GOOGLE_CLIENT_ID: 'googleClientId',
  GOOGLE_CLIENT_SECRET: 'googleClientSecret',
  GOOGLE_USER_LOGIN_REDIRECT_URL: 'googleUserLoginRedirectUrl',
  GOOGLE_PERFORMER_LOGIN_REDIRECT_URL: 'googlePerformerLoginRedirectUrl',

  FACEBOOK_LOGIN_ENABLED: 'facebookLoginEnabled',
  FACEBOOK_APP_ID: 'facebookAppId',
  FACEBOOK_APP_SECRET: 'facebookAppSecret',
  FACEBOOK_USER_LOGIN_REDIRECT_URL: 'facebookUserLoginRedirectUrl',
  FACEBOOK_PERFORMER_LOGIN_REDIRECT_URL: 'facebookPerformerLoginRedirectUrl'
};

const settings = [
  {
    key: SETTING_KEYS.GOOGLE_CLIENT_ID,
    value: '',
    name: 'GG Client ID',
    description: 'Google Client ID',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.GOOGLE_CLIENT_SECRET,
    value: '',
    name: 'GG Client Secret',
    description: 'Google Client Secret',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  // {
  //   key: SETTING_KEYS.GOOGLE_USER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/user?network=google`,
  //   name: 'Google Redirect URL For User',
  //   description: `Redirect URL after authenticated with Google for user. Default is https://${process.env.DOMAIN}/auth/login/user?network=google. This URL must be added in your Google app > Credentials > OAuth 2.0 Client IDs > Authorized redirect URIs`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  // {
  //   key: SETTING_KEYS.GOOGLE_PERFORMER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/performer?network=google`,
  //   name: 'Google Redirect URL For Performer',
  //   description: `Redirect URL after authenticated with Google for performer. Default is https://${process.env.DOMAIN}/auth/login/user?network=google. This URL must be added in your Google app > Credentials > OAuth 2.0 Client IDs > Authorized redirect URIs`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  {
    key: SETTING_KEYS.GOOGLE_LOGIN_ENABLED,
    value: false,
    name: 'Google Login Enabled',
    description: 'Enable / Disable Twitter login',
    public: true,
    group: 'socialConnect',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.TWITTER_CLIENT_ID,
    value: '',
    name: 'Twitter Client ID',
    description: 'Twitter consumer API key',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.TWITTER_CLIENT_SECRET,
    value: '',
    name: 'Twitter Client Secret',
    description: 'Twitter consumer API secret',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  // {
  //   key: SETTING_KEYS.TWITTER_LOGIN_CALLBACK_URL,
  //   value: `https://api.${process.env.DOMAIN}/auth/twitter/callback`,
  //   name: 'Twitter Login Callback URL',
  //   description: `Redirect URL after authenticated with Twitter. URL must not have query string, and must be added in the Twitter callbacks list. Default https://api-domain/auth/twitter/callback`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  // {
  //   key: SETTING_KEYS.TWITTER_REDIRECT_LINK_AFTER_LOGIN_CALLBACK,
  //   value: `https://${process.env.DOMAIN}/profile`,
  //   name: 'Twitter redirect after callback',
  //   description: 'Redirect URL after verify with server.',
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  // {
  //   key: SETTING_KEYS.TWITTER_USER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/user`,
  //   name: 'Twitter Redirect URL For User',
  //   description: `Redirect URL after authenticated with Twitter. URL must not have query string, and must be added in the Twitter callbacks list. Default is https://${process.env.DOMAIN}/auth/login/user`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  // {
  //   key: SETTING_KEYS.TWITTER_PERFORMER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/performer`,
  //   name: 'Twitter Redirect URL For Performer',
  //   description: `Redirect URL after authenticated with Twitter. URL must not have query string, and must be added in the Twitter callbacks list. Default is https://${process.env.DOMAIN}/auth/login/performer`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  {
    key: SETTING_KEYS.TWITTER_LOGIN_ENABLED,
    value: false,
    name: 'Twitter Login Enabled',
    description: 'Enable / Disable Twitter login',
    public: true,
    group: 'socialConnect',
    editable: true,
    type: 'boolean'
  },

  // fb
  {
    key: SETTING_KEYS.FACEBOOK_LOGIN_ENABLED,
    value: false,
    name: 'Facebook Login Enabled',
    description: 'Enable / Disable Facebook login',
    public: true,
    group: 'socialConnect',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.FACEBOOK_APP_ID,
    value: '',
    name: 'Facebook App ID',
    description: 'Facebook app id',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.FACEBOOK_APP_SECRET,
    value: '',
    name: 'Facebook App Secret',
    description: 'Facebook app secret',
    public: false,
    group: 'socialConnect',
    editable: true,
    type: 'text'
  },
  // {
  //   key: SETTING_KEYS.FACEBOOK_USER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/user?network=facebook`,
  //   name: 'Facebook Redirect URL For User',
  //   description: `Redirect URL after authenticated with FB for user. Default is https://${process.env.DOMAIN}/auth/login/user?network=facebook. This URL must be added in your Facebook app > Facebook Login > Settings > Valid OAuth Redirect URIs`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // },
  // {
  //   key: SETTING_KEYS.FACEBOOK_PERFORMER_LOGIN_REDIRECT_URL,
  //   value: `https://${process.env.DOMAIN}/auth/login/performer?network=facebook`,
  //   name: 'Facebook Redirect URL For Performer',
  //   description: `Redirect URL after authenticated with FB for performer. Default is https://${process.env.DOMAIN}/auth/login/user?network=facebook. This URL must be added in your Facebook app > Facebook Login > Settings > Valid OAuth Redirect URIs`,
  //   public: false,
  //   group: 'socialConnect',
  //   editable: true,
  //   type: 'text'
  // }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate socialConnect settings');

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
  console.log('Migrate socialConnect-login settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
