const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  PAYPAL_ENABLED: 'paypalEnabled',
  PAYPAL_SANDBOX: 'paypalSandbox',
  PAYPAL_REST_CLIENT_ID: 'paypalRestClientId',
  PAYPAL_REST_CLIENT_SECRET: 'paypalRestClientSecret',
  PAYPAL_CURRENCY: 'paypalCurrency',
  PAYPAL_RETURN_URL: 'paypalReturnUrl',
  PAYPAL_CANCEL_URL: 'paypalCancelUrl',
  PAYPAL_IPN_URL: 'paypalIPNlUrl'
};

const settings = [
  {
    key: SETTING_KEYS.PAYPAL_ENABLED,
    value: false,
    name: 'Enable',
    description: 'Enable / disable PP payment gateway',
    public: true,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.PAYPAL_SANDBOX,
    value: true,
    name: 'Sandbox?',
    description: 'Sandbox (test) environtment or live environment',
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.PAYPAL_REST_CLIENT_ID,
    value: '',
    name: 'Client ID',
    description: `To generate REST API credentials for the sandbox and live environments:
    1. Log in to the Developer Dashboard with your PayPal account at https://developer.paypal.com/.
    2. Under the DASHBOARD menu, select My Apps & Credentials.
    3. Make sure you're on the Sandbox tab to get the API credentials you'll use while you're developing code. After you test and before you go live, switch to the Live tab to get live credentials.
    4. Under the App Name column, select Default Application, which PayPal creates with a new Developer Dashboard account. Select Create App if you don't see the default app.`,
    public: true,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.PAYPAL_REST_CLIENT_SECRET,
    value: '',
    name: 'Client secret',
    description: 'Restful client secret',
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.PAYPAL_CURRENCY,
    value: 'USD',
    name: 'Currency',
    description: 'Currency code which is used in the PP platform. Check list supported here https://developer.paypal.com/docs/reports/reference/paypal-supported-currencies/',
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.PAYPAL_RETURN_URL,
    value: `https://${process.env.DOMAIN}/account/user/funds-tokens`,
    name: 'Return URL',
    description: `The URL where the customer is redirected after the customer approves the payment. Default is funds/tokens page https://web-domain/account/user/funds-tokens`,
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.PAYPAL_CANCEL_URL,
    value: `https://${process.env.DOMAIN}/account/user/funds-tokens`,
    name: 'Cancel URL',
    description: `The URL where the customer is redirected after the customer cancels the payment. Default is funds/tokens page https://web-domain/user/account/funds-tokens`,
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.PAYPAL_IPN_URL,
    value: `https://api.${process.env.DOMAIN}/payment/paypal/callhook`,
    name: 'IPN URL',
    description: `The URL notification from Paypal. Default is https://api-domain/payment/paypal/callhook`,
    public: false,
    group: 'paypal',
    editable: true,
    visible: true,
    type: 'text'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Paypal settings');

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
  next();
}

module.exports.down = function down(next) {
  next();
}
