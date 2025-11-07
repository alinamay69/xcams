import { LockOutlined, PlayCircleOutlined } from '@ant-design/icons';
import NumberFormat from '@components/common/layout/numberformat';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import { Tag } from 'antd';
import Link from 'next/link';
import React from 'react';
import { IVideo } from 'src/interfaces';
import { defaultColor, formatDuration } from 'src/lib';

import style from './video-item.module.less';

interface IProps {
  video: IVideo;
}
export const generateToken = (token: number, isSale: boolean, isAuction:boolean, isBought, auctionStatus:string) => (
  <Tag color={isSale || isAuction ? defaultColor.primaryColor : defaultColor.successColor} className="uppercase">
    {isSale ? <NumberFormat value={token} suffix=" tokens" /> : isBought ? ('Bought') : !isSale && isAuction ? (auctionStatus === 'created' ? 'Bidding' : 'Bidded') : <FormatTranslation id="common:free" /> }
  </Tag>
);

export function VideoItem({ video }: IProps) {
  return (
    <div className={style.item}>
      <div
        className="item-image"
        style={{ backgroundImage: `url(${video.thumbnail || video?.video?.thumbnails[0] || '/no-image.png'})` }}
      >
        <div className="value">
          {generateToken(video.token, video.isSaleVideo, video.isAuction, video.isBought, video.auctionStatus)}
        </div>

        {video.isSaleVideo && !video.isBought && (
          <div className="item-lock">
            <LockOutlined />
          </div>
        )}
        {video.video && video.video.duration && (
          <div className="item-duration ant-tag ant-tag-has-color">
            {formatDuration(video.video.duration)}
          </div>
        )}
        <Link
          shallow={false}
          href={{
            pathname: video.isAuction && !video.isBought ? '/bidding-video/[id]' : '/videos/[id]',
            query: { id: video._id, data: JSON.stringify(video) }
          }}
          as={`/${video.isAuction && !video.isBought ? 'bidding-video' : 'videos'}/${video._id}`}
          passHref
        >
          <a>
            <PlayCircleOutlined className="icon-play" />
          </a>
        </Link>
      </div>
      <div className="item-title">
        <span className="item-name">{video.title}</span>
      </div>
    </div>
  );
}

export default VideoItem;
