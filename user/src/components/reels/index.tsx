import SeoMetaHead from '@components/common/seo-meta-head';
import { reactionService } from '@services/reaction.service';
import { reelsService } from '@services/reels.service';
import {
  Layout, message
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useSelector } from 'react-redux';

import style from './index.module.less';
import ReelsCard from './reels-card';

function TiktokUI() {
  const [videos, setVideos] = useState([]);
  const videoRefs = useRef([]);
  const [muted, setMuted] = useState(true);
  const user = useSelector((state: any) => state.user.current);

  const getListReels = async () => {
    try {
      const resp = await reelsService.userSearch();
      setVideos(resp.data);
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'An error occurred, please try again');
    }
  };

  useEffect(() => {
    getListReels();
  }, []);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.8
    };
    const handleIntersection = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const videoElement = entry.target;
          videoElement.play();
        } else {
          const videoElement = entry.target;
          videoElement.pause();
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);
    // videoRefs.current.forEach((videoRef) => {
    //   observer.observe(videoRef);
    // });
    return () => {
      observer.disconnect();
    };
  }, [videos]);

  const handelVideoRef = (index) => (ref) => {
    videoRefs.current[index] = ref;
  };

  const handleReaction = async (data: any) => {
    try {
      const newData = {
        objectId: data.video.fileId,
        action: 'like',
        objectType: 'reels'
      };

      if (data.video.isLiked) {
        await reactionService.delete(newData);
        getListReels();
      } else {
        await reactionService.create(newData);
        getListReels();
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    }
  };

  return (
    <Layout>
      <SeoMetaHead item={{ title: 'Reels' }} />
      <div
        className={style.app}
        id="tiktokScrollDiv"
        style={{
          height: 'calc(100vh - 101px)',
          overflow: 'auto'
        }}
      >
        <InfiniteScroll
          dataLength={videos.length}
          next={getListReels}
          style={{ overflow: 'auto', height: 'calc(100vh - 101px)' }} // Adjusting height calculation
          hasMore
          loader={<h4>Loading...</h4>}
          scrollableTarget="tiktokScrollDiv"
          scrollThreshold={0.8}
        >
          <div className={!user._id ? 'nav-brand' : 'nav-brand-none'}>
            {/* Additional content or elements */}
          </div>
          {videos.length > 0 && videos.map((item, index) => (
            <ReelsCard
              key={item._id}
              item={item}
              setVideoRef={handelVideoRef(index)}
              muted={muted}
              setMuted={setMuted}
              handleReaction={handleReaction}
            />
          ))}
          {!videos.length && <div className="text-center no-item" style={{ fontSize: '20px', color: 'white' }}>No reels</div>}
        </InfiniteScroll>
      </div>
    </Layout>
  );
}

export default TiktokUI;
