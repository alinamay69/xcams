const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  WATERMARK_ENABLED: 'watermarkEnabled',
  WATERMARK_TEXT_PATTERN: 'watermarkTextPattern',
  WATERMARK_OPACITY: 'watermarkOpacity',
  WATERMARK_COLOR: 'watermarkColor',
  WATERMARK_FONT_SIZE: 'watermarkFontSize',
  WATERMARK_BOTTOM: 'watermarkBottom',
  WATERMARK_TOP: 'watermarkTop',
  WATERMARK_LEFT: 'watermarkLeft',
  WATERMARK_ALIGN: 'watermarkAlign'
};

const settings = [
  {
    key: SETTING_KEYS.WATERMARK_ENABLED,
    value: false,
    name: 'Enable watermak',
    description: 'Enable watermark will add the text into new uploaded videos / photos',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.WATERMARK_TEXT_PATTERN,
    value: `${process.env.DOMAIN}/PERFORMR_USERNAME`,
    name: 'Text pattern',
    description: 'Pattern for the text. `PERFORMR_USERNAME` will be replaced arcordingly',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.WATERMARK_OPACITY,
    value: 0.8,
    name: 'Opacity',
    description: 'Opacity of the watermark. From 0 - 1',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'number',
    meta: {
      min: 0,
      max: 1,
      step: 0.1
    }
  },
  {
    key: SETTING_KEYS.WATERMARK_COLOR,
    value: '#ffffff',
    name: 'Color',
    description: 'Color code in Hex (with 6 characters of color code). Get your code here https://htmlcolorcodes.com/',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'text'
  },
  {
    key: SETTING_KEYS.WATERMARK_FONT_SIZE,
    value: 24,
    name: 'Font size',
    description: 'Text font size based on 1080 pixels of width.',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'number'
  },
  {
    key: SETTING_KEYS.WATERMARK_BOTTOM,
    value: 10,
    name: 'Bottom',
    description: 'Margin bottom. Apply if align is bottom',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'number'
  },
  {
    key: SETTING_KEYS.WATERMARK_TOP,
    value: 20,
    name: 'Top',
    description: 'Margin top. Apply if align is top',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'number'
  },
  {
    key: SETTING_KEYS.WATERMARK_LEFT,
    value: 10,
    name: 'Left',
    description: 'Margin left.',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'number'
  },
  {
    key: SETTING_KEYS.WATERMARK_ALIGN,
    value: 'bottom',
    name: 'Align',
    description: 'Align. Support these values: top, middle and bottom only',
    public: false,
    group: 'watermark',
    editable: true,
    type: 'text'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate watermark settings');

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
    }
  }
  // eslint-disable-next-line no-console
  console.log('Migrate watermark done');
  next();
};

module.exports.down = function down(next) {
  next();
};
