// import { ReelsPlayerProvider, usePlayer } from '@components/video/reels-player-provider';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';

import FooterLeft from './FooterLeft';
import FooterRight from './FooterRight';
import style from './reels-card.module.less';

const ReelsPlayer = dynamic(() => import('@components/videos/reels-player'), {
  ssr: false
});

interface IProps {
  item: any;
  setVideoRef?: Function;
  muted?: boolean;
  setMuted?: Function;
  handleReaction?: Function;
}

function ReelsCard({
  item,
  setVideoRef = () => {},
  handleReaction = () => {}
}: IProps) {
  const videoRef = useRef<any>(null);
  const [isMuted, setIsMuted] = useState(false);

  const thumbUrl = item?.thumbnail
    || (item?.video?.thumbnails && item?.video?.thumbnails[0])
    || (item?.teaser?.thumbnails && item?.teaser?.thumbnails[0])
    || '/no-image.jpg';

  const videoJsOptions = {
    key: item?.fileId,
    playsinline: true,
    poster: thumbUrl,
    sources: [
      {
        src: item?.video?.url || '',
        type: 'video/mp4'
      }
    ],
    muted: isMuted
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className={style['app-content']}>
      <div className="app-item">
        <div className="video-container">
          <div className="video">
            <div className={style['video-inview']}>
              <div className="video-player">
                <ReelsPlayer
                  className="player"
                  pauseHiddenVideo
                  ref={(ref) => {
                    videoRef.current = ref;
                    setVideoRef(ref);
                  }}
                  {...videoJsOptions}
                />
              </div>
            </div>
            <div className="footer-left">
              <FooterLeft
                username={item?.title}
                description={item?.description}
                avatar={item?.performer?.avatar}
                displayName={item?.performer?.name || item?.performer?.username}
                per={item?.performer}
                participants={item?.participants}
              />
            </div>
          </div>
        </div>
        <div className="footer-right-content">
          <FooterRight
            item={item}
            performer={item?.performer}
            onMuteToggle={handleMute.bind(this)}
            isMuted={isMuted}
            handleReaction={handleReaction}
          />
        </div>
      </div>
    </div>
  );
}

export default ReelsCard;
