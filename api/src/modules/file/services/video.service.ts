/* eslint-disable no-promise-executor-return */
// import { spawn } from 'child_process';
import { join } from 'path';
import { StringHelper } from 'src/kernel';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import * as path from 'path';
import { Injectable } from '@nestjs/common';
import * as Ffmpeg from 'fluent-ffmpeg';
import { ConvertMp4ErrorException } from '../exceptions';
import { WatermarkOptions } from '../models';

export interface IConvertOptions {
  toPath?: string;
  size?: string; // https://github.com/fluent-ffmpeg/node-fluent-ffmpeg#video-frame-size-options
  watermark?: WatermarkOptions;
  fromTime?:string;
}

export interface IConvertResponse {
  fileName: string;
  toPath: string;
}

@Injectable()
export class VideoFileService {
  public async convert2Mp4(
    filePath: string,
    options = {} as IConvertOptions
  ): Promise<IConvertResponse> {
    try {
      const fileName = `${StringHelper.randomString(5)}_${StringHelper.getFileName(filePath, true)}.mp4`;
      // const toPath = options.toPath || join(StringHelper.getFilePath(filePath), fileName);
      const toPath = options.toPath || join(path.dirname(filePath), fileName)
      
      return new Promise((resolve, reject) => {
        const command = Ffmpeg(filePath)
                 // set target codec
                  .videoCodec('libx264')
                  // .addOption('-vf', 'scale=2*trunc(iw/2):-2')
                  .outputOptions('-strict -2');
        if (options.watermark) {
          const useImage = SettingService.getValueByKey(SETTING_KEYS.WATERMARK_USE_IMAGE);
          if (!useImage) {
            const {
              text,
              color = '#ffffff',
              fontSize = 24,
              opacity = 1,
              bottom = 10,
              top = 20,
              left = 10,
              align = 'top' // support top, middle, bottom only
            } = options.watermark;
            let textPos = 'x=(w-text_w)/2:y=(h-text_h)/2'; // middle
            // center x=(w-text_w)/2:y=(h-text_h)/2
            switch (align) {
              case 'bottom':
                textPos = `x=${left}:y=H-th-${bottom}`;
                break;
              case 'top':
                textPos = `x=${left}:y=${top}`;
                break;
              default:
                break;
            }

            const fontfile = join(__dirname, '..', '..', '..', 'fonts', 'montserrat.ttf');
            command.addOption('-vf', `drawtext='fontfile=${fontfile}:text='${text}':${textPos}:fontsize=${fontSize}:fontcolor=${color}@${opacity}'`);
          } else {
            const watermarkFile = SettingService.getValueByKey(SETTING_KEYS.WATERMARK_FILE);
            const {
              opacity = 1,
              align,
              left,
              bottom,
              top
            } = options.watermark;
            let overlay = '(W-w)/2:(H-h)/2'; // middle
            switch (align) {
              case 'bottom':
                overlay = `W-w-${left}:H-h-${bottom}`;
                break;
              case 'top':
                overlay = `W-w-${left}:${top}`;
                break;
              default:
                break;
            }
            command.input(watermarkFile)
              // .complexFilter([
              //   'overlay=W-w-10:H-h-10'
              // ]);
              .complexFilter(`[1][0]scale2ref=w=oh*mdar:h=ih*0.1[logo1][video];[logo1]format=rgba,colorchannelmixer=aa=${opacity}[logo]; [video][logo]overlay=${overlay}`)
          }
        }

        command.on('end', () => resolve({
          fileName,
          toPath
        }))
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .on('progress',  (progress) => {
          // console.log(`Processing: ${  progress.percent  }% done`);
        })
          .on('error', reject)
          .toFormat('mp4');

        if (options.size) {
          command.size(options.size);
        }
        // save to file
        command.saveToFile(toPath);

        // const q = `ffmpeg -i ${filePath} ${outputOptions} ${toPath}`;
        // // use spawn, avoid exception buffer when it is more than 200KB
        // const command = spawn(q, [], {
        //   shell: true,
        //   // stdin, stdout, stderr
        //   stdio: ['ignore', 'ignore', 'pipe']
        // });
        // let e = '';
        // command.stderr.on('data', (data) => {
        //   e += data;
        // });
        // command.on('exit', (code) => {
        //   if (!code) {
        //     resolve({
        //       fileName,
        //       toPath
        //     });
        //     return;
        //   }
        //   reject(new Error(e));
        // });
      });
    } catch (e) {
      throw new ConvertMp4ErrorException(e);
    }
  }

  public async getDuration(filePath: string): Promise<number> {
    // eslint-disable-next-line
    return new Promise((resolve, reject) => Ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        resolve(parseInt(metadata.format.duration as any, 10));
      }

      return resolve(parseInt(metadata.format.duration as any, 10));
    }));
  }

  public async createThumbs(filePath: string, options: {
    toFolder: string;
    count?: number;
    size?: string;
  }): Promise<string[]> {
    let thumbs = [];
    return new Promise((resolve, reject) => Ffmpeg(filePath)
      .on('filenames', (filenames) => {
        thumbs = filenames;
      })
      .on('end', () => {
        resolve(thumbs)
      })
      .on('error', reject)
      .screenshot({
        folder: options.toFolder,
        filename: `${StringHelper.randomString(5)}-%s.png`,
        count: options.count || 3,
        size: options.size || '320x240'
      }));
  }

  public async generateClip(
    filePath: string,
    options = {} as IConvertOptions,
    duration = 15
  ): Promise<IConvertResponse> {
    try {
      const fileName = `${StringHelper.randomString(5)}_${StringHelper.getFileName(filePath, true)}.mp4`;
      const toPath = options.toPath || join(StringHelper.getFilePath(filePath), fileName);

      return new Promise((resolve, reject) => {
        // eslint-disable-next-line new-cap
        const command = Ffmpeg(filePath)
          // set target codec
        // https://gist.github.com/nikhan/26ddd9c4e99bbf209dd7
        // ffmpeg -i in.mkv -pix_fmt yuv420p -vcodec libx264 -vf scale=640:-1 -acodec aac -vb 1024k -minrate 1024k -maxrate 1024k -bufsize 1024k -ar 44100  -ac 2  -strict experimental -r 30  out.mp4
        // ffmpeg -i test.mov -vcodec libx264 -vf 'scale=640:trunc(ow/a/2)*2' -acodec aac -vb 1024k -minrate 1024k -maxrate 1024k -bufsize 1024k -ar 44100 -strict experimental -r 30 out.mp4s
          .videoCodec('libx264')
          .addOption('-ss', options.fromTime || '0')
          .addOption('-t', duration?.toString())
          .addOption('-pix_fmt', 'yuv420p')
          .addOption('-vf', 'scale=640:-1')
          .addOption('-acodec', 'aac')
          .addOption('-vb', '1024k')
          .addOption('-minrate', '1024k')
          .addOption('-maxrate', '1024k')
          .addOption('-bufsize', '1024k')
          .addOption('-ar', '44100')
          .addOption('-ac', '2')
          .addOption('-r', '24')
          .size('360x?')
          .outputOptions('-strict experimental')
          .on('end', () => resolve({
            fileName,
            toPath
          }))
          .on('error', reject)
          .toFormat('mp4');

        if (options.size) {
          command.size(options.size);
        }
        // save to file
        command.save(toPath);
      });
    } catch (e) {
      throw new ConvertMp4ErrorException(e);
    }
  }
}
