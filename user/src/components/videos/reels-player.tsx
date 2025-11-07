/* eslint-disable react/button-has-type */
import 'node_modules/video.js/dist/video-js.min.css';

import { useIsInViewport } from '@lib/hooks';
import { setVideoPlaying } from '@redux/videos/actions';
import { useEffect, useRef, useState } from 'react';
import { InView } from 'react-intersection-observer';
import { useDispatch } from 'react-redux';
import videojs, { VideoJsPlayer } from 'video.js';

import style from './reels-player.module.less';

export function ReelsPlayer({ pauseHiddenVideo = false, id, ...props }: any) {
  const videoNode = useRef<HTMLVideoElement>(null);
  const player = useRef<VideoJsPlayer>();
  const isIntersecting = useIsInViewport(videoNode);
  const [isPlayed, setIsPlay] = useState(false);
  const [isStop, setIsStop] = useState(false);
  const dispatch = useDispatch();
  const [readyToPlay, setReadyToPlay] = useState(false);
  const [videoInView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  const [progress, setProgress] = useState(0);

  const handleOnPlay = () => {
    if (isPlayed) return;
    !isPlayed && setIsPlay(true);
    // eslint-disable-next-line react/prop-types
    const { onPlay } = props;
    onPlay && onPlay();
    dispatch(setVideoPlaying(id));

    if (pauseHiddenVideo) {
      const videos = document.querySelectorAll<HTMLVideoElement>(`video:not(video[data-id=video-${id}])`);
      videos.forEach((video) => video.pause());
    }
  };

  const stop = () => {
    setIsPlay(false);
  };

  useEffect(() => {
    player.current = videojs(videoNode.current, { ...props, controlBar: false, bigPlayButton: true });
    player.current.addClass('video-js');
    player.current.on('play', handleOnPlay);
    player.current.on('timeupdate', () => {
      setProgress((player.current.currentTime() / player.current.duration()) * 100);
    });
    videoNode.current.addEventListener('ended', stop);
    videoNode.current.addEventListener('error', stop);
    videoNode.current.addEventListener('pause', stop);

    return () => {
      if (player.current) {
        player.current.off('play', handleOnPlay);
      }
    };
  }, []);

  const handleVideo = () => {
    setIsStop(!isStop);
    if (isStop === true) {
      player.current.pause();
    } else {
      player.current.play();
    }
  };

  useEffect(() => {
    if (pauseHiddenVideo && !isIntersecting) {
      videoNode.current && videoNode.current.pause();
    }
  }, [isIntersecting, pauseHiddenVideo]);

  useEffect(() => {
    if (props.muted && player.current) {
      player.current.muted(true);
    }
    if (!props.muted && player.current) {
      player.current.muted(false);
    }
  }, [props.muted]);

  useEffect(() => {
    if (videoInView) {
      if (player.current && player.current.paused && readyToPlay) {
        player.current.play();
        setPlaying(true);
      }
    } else if (playing) {
      player.current && player.current.pause();
      setPlaying(false);
    }
  }, [videoInView, readyToPlay]);

  return (

    <div className="videojs-player" style={{ paddingTop: '5px', paddingBottom: '5px', cursor: 'pointer' }}>
      <InView className={style['video-inview']} threshold={0.8} onChange={(inView) => setInView(inView)}>
        <div data-vjs-player onClick={handleVideo} aria-hidden className={style['video-container']}>
          <video
            data-id={`video-${id}`}
            disablePictureInPicture
            data-setup='{"controlBar": {"pictureInPictureToggle": false}}'
            ref={videoNode}
            className="video-js"
            onCanPlay={() => setReadyToPlay(true)}
          />
          {!isPlayed && (
            <img className={style['play-reels']} src="/play.png" alt="play-video" />
          )}
          <progress className={style['progress-bar']} max="100" value={progress}>
            Progress
          </progress>

        </div>
      </InView>
    </div>

  );
}

export default ReelsPlayer;
