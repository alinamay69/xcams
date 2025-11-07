import { generateToken } from '@components/performer-assets/video-carousel/video-item';
import Link from 'next/link';
import React from 'react';
import { IVideo } from 'src/interfaces';

import style from './video-single-card.module.less';

interface IProps {
  video: IVideo;
}

function VideoSingleCard({ video }: IProps) {
  const {
    token, title, thumbnail, isSaleVideo, _id, isAuction, isBought, auctionStatus
  } = video;
  return (
    <div className={style['video-single-card']}>
      <div className="video-single-card-thumb">
        <div className="value">{generateToken(token, isSaleVideo, isAuction, isBought, auctionStatus)}</div>
        <Link
          href={{
            pathname: video.isAuction && !video.isBought ? '/auction/[id]' : '/videos/[id]',
            query: { id: _id, data: JSON.stringify(video) }
          }}
          as={`/${video.isAuction && !video.isBought ? 'auction' : 'videos'}/${video._id}`}
        >
          <a>
            <img src={(thumbnail && thumbnail !== 'null' && thumbnail) || video.video.thumbnails[0] || 'no-image.png'} alt="" />
          </a>
        </Link>
      </div>
      <div className="info">{title}</div>
    </div>
  );
}

export default VideoSingleCard;
