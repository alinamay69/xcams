import * as sharp from 'sharp';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { WatermarkOptions } from '../models';

export class ImageService {
  public async createThumbnail(filePath: string | Buffer, options?: {
    width?: number;
    height?: number;
    toPath?: string;
  }): Promise<sharp.OutputInfo | Buffer> {
    // eslint-disable-next-line no-param-reassign
    options = options || {
      width: 200, // TODO - from config
      height: 200
    };
    // if (file.mimeType && !file.mimeType.includes('image')) {
    //   throw new InvalidImageException();
    // }

    if (options.toPath) {
      return sharp(filePath)
        .rotate()
        .resize(options.width, options.height)
        .toFile(options.toPath);
    }

    return sharp(filePath)
      .rotate()
      .resize(options.width, options.height)
      .toBuffer();
  }

  public async getMetaData(filePath: string | Buffer) {
    return sharp(filePath).metadata();
  }

  public async replaceWithoutExif(
    filePath: string | Buffer,
    options?: {
      watermark?: WatermarkOptions;
    }
  ) {
    // auto rotate
    const item = sharp(filePath).rotate();
    if (options?.watermark) {
      const metadata = await item.metadata();
      const {
        text,
        color = '#fff',
        fontSize = 24,
        opacity = 1,
        bottom = 10,
        top = 20,
        left = 10,
        align = 'middle' // support top, middle, bottom only
      } = options.watermark;

      let textX: string | number = '50%';
      let textY: string | number = '50%';
      switch (align) {
        case 'middle':
          textX = '50%';
          textY = '50%';
          break;
        case 'top':
          textX = left;
          textY = top;
          break;
        default:
          textX = left;
          textY = metadata.height - bottom;
          break;
      }

      // font size need to be resized with standard size (1080px of width)
      const newFontsize = Math.round((fontSize * metadata.width) / 1080);

      const textedSVG = Buffer.from(`<svg viewBox="0 0 ${metadata.width} ${metadata.height}">
        <rect x="0" y="0" width="10%" height="100%" fill="none" stroke="none" />
        <text x="${textX}" y="${textY}" font-size="${newFontsize}" fill="${color}" fill-opacity="${opacity}">${text}</text>
      </svg>`);
      item.composite([
        {
          input: textedSVG
        }
      ]);
    }

    return item.toBuffer();
  }

  public async addWatermark(
    filePath: string | Buffer,
    options?: WatermarkOptions
  ) {
    const item = sharp(filePath).rotate();
    const metadata = await item.metadata();
    const {
      text,
      color = '#fff',
      fontSize = 24,
      opacity = 1,
      bottom = 10,
      top = 20,
      left = 10,
      align = 'middle' // support top, middle, bottom only
    } = options;

    let textX: string | number = '50%';
    let textY: string | number = '50%';
    switch (align) {
      case 'middle':
        textX = '50%';
        textY = '50%';
        break;
      case 'top':
        textX = left;
        textY = top;
        break;
      default:
        textX = left;
        textY = metadata.height - bottom;
        break;
    }
    if (options.useText) {
      // font size need to be resized with standard size (1080px of width)
      const newFontsize = Math.round((fontSize * metadata.width) / 1080);
      const textedSVG = Buffer.from(`<svg viewBox="0 0 ${metadata.width} ${metadata.height}">
          <rect x="0" y="0" width="10%" height="100%" fill="none" stroke="none" />
          <text x="${textX}" y="${textY}" font-size="${newFontsize}" fill="${color}" fill-opacity="${opacity}">${text}</text>
        </svg>`);
      item.composite([
        {
          input: textedSVG
        }
      ]);
    } else {
      const watermarkFile = SettingService.getValueByKey(SETTING_KEYS.WATERMARK_FILE);
      item.composite([
        {
          input: watermarkFile,
          gravity: 'southeast'
        }
      ]);
    }
    return item.toBuffer();
  }

  public async blur(input: string | Buffer, options = {
    sigma: 6, // a value between 0.3 and 1000 representing the sigma of the Gaussian mask, where sigma = 1 + radius / 2
    width: 200,
    height: 200
  }) {
    let { sigma = 10 } = options;
    const { width = 100, height = 100 } = options;
    if (sigma < 0.3 || sigma > 1000) sigma = 10;

    return sharp(input)
      .resize(width, height)
      .blur(sigma)
      .toBuffer();
  }
}
