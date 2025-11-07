import {
  ClockCircleOutlined
  // HourglassOutlined
} from '@ant-design/icons';
import BiddingList from '@components/auction/auction-bidding-list';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import { updateCurrentUserBalance } from '@redux/user/actions';
import { biddingVideoService } from '@services/bidding-video.service';
import {
  Alert, Button, Col, Input, message, Row
} from 'antd';
import moment from 'moment';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import Countdown from 'react-countdown';
import { connect, ConnectedProps } from 'react-redux';
import Popup from 'src/components/common/base/popup';
import { IVideo } from 'src/interfaces';
import {
  formatDate,
  formatDuration,
  getResponseError,
  redirect
} from 'src/lib';
import { videoService } from 'src/services';

import style from './index.module.less';

const SeoMetaHead = dynamic(() => import('@components/common/seo-meta-head'));
const NumberFormat = dynamic(() => import('@components/common/layout/numberformat'));
// const Popup = dynamic(() => import('src/components/common/base/popup'), { ssr: false });

const mapStates = (state) => ({
  placeholderAvatarUrl: state.ui.placeholderAvatarUrl,
  loggedIn: state.auth.loggedIn,
  currentUser: state.user.current,
  currentPerformer: state.performer.current
});
const mapDispatch = {
  dispatchUpdateCurrentUserBalance: updateCurrentUserBalance
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  data: IVideo
};

function AuctionPage({
  data,
  loggedIn,
  currentUser,
  dispatchUpdateCurrentUserBalance
}: IProps & PropsFromRedux) {
  const router = useRouter();
  const popupRef = useRef<any>(null);
  const [video, setVideo] = useState(data);
  const [currentPrice, setCurrentPrice] = useState(video.minBidIncrement || 0);
  const [list, setList] = useState([]);
  const limit = 10;
  const { t } = useTranslation();
  const [biddingPrice, setBiddingPrice] = useState(video.price + video.minBidIncrement);

  const dataSource: { title: string; description: any }[] = [
    { title: `${t('common:postedBy')}:`, description: video.performer?.username },
    { title: `${t('common:addedOn')}:`, description: formatDate(video.createdAt) },
    { title: `${t('common:duration')}:`, description: formatDuration(video.video?.duration) }
  ];

  if (video.isSaleVideo) {
    dataSource.push({
      title: `${t('common:price')}:`,
      description: <NumberFormat value={video.token} suffix={` ${t('common:tokens')}`} />
    });
  }

  /**
   * get details, reload detail
   */
  const getVideoDetail = async () => {
    try {
      const resp = await videoService.userFindVideoById(video._id);
      setVideo(resp.data);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };
  const getListBidding = async () => {
    try {
      const resp = await biddingVideoService.searchBidding({
        limit,
        objectId: video._id
      });
      if (resp?.data) {
        setList(resp.data?.map((bid) => ({
          token: bid.price,
          username: bid.creator.username
        })));
      }
    } catch (e) {
      message.error('An error occurred, please try again');
    }
  };
  const handleClickBidding = async () => {
    if (!currentUser._id) {
      message.error('Please login or register to join this auction!');
      router.push('/auth/login');
      return;
    }
    if (!biddingPrice) {
      message.error('Please enter bidding price!');
      return;
    }
    if (currentUser.balance < currentPrice + video.minBidIncrement) {
      message.error(`You need at least $${currentPrice + video.minBidIncrement} to offer a bid`);
      return;
    }
    try {
      const payload = {
        objectId: video._id,
        objectType: 'video',
        price: Number(biddingPrice),
        performerId: video.performerId
      };
      await biddingVideoService.create(payload);
      message.success('Bidding successfully');
      setCurrentPrice(biddingPrice);
      dispatchUpdateCurrentUserBalance(-1 * biddingPrice);
      popupRef.current.setVisible(false);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  useEffect(() => {
    getVideoDetail();
  }, []);

  const getMaxBidding = async () => {
    try {
      const resp = await biddingVideoService.getMaxPrice(video._id);
      if (resp.data > 0) {
        setCurrentPrice(resp.data);
      }
    } catch (e) {
      message.error('An error occurred, please try again');
    }
  };
  useEffect(() => {
    getMaxBidding();
    getListBidding();
    const intervalId = setInterval(() => {
      getMaxBidding();
      getListBidding();
    }, 5000); // in milliseconds
    return () => clearInterval(intervalId);
  }, [video]);

  // Renderer callback with condition
  const renderCountDown = ({
    hours, minutes, seconds, completed
  }) => {
    if (completed) {
    // Render a complete state
    }
    // Render a countdown
    return (
      <span>
        {hours}
        :
        {minutes}
        :
        {seconds}
      </span>
    );
  };

  const bidding = () => {
    if (!loggedIn) {
      message.error(`${t('common:errPleaseLogin')}!`);
      return;
    }

    popupRef.current.setVisible(true);
  };
  return (
    <div className={style['video-detail-page']}>
      <SeoMetaHead item={video} canonical={`/videos/${video._id}`} />
      <div className={style['video-header']}>
        <div className={style['vid-title']}>{video.title}</div>
        <div className={style['vid-duration']}>
          <ClockCircleOutlined />
              &nbsp;
          {formatDate(video.createdAt)}
        </div>
      </div>
      <div className={style['video-player']}>
        {(video.isAuction && !video.isBought && video.trailer) && (
          <>
            <video
              src={video?.trailer.url}
              controls
              poster={video?.thumbnail ? video?.thumbnail : '/no-image.jpg'}
            />
            <p style={{ margin: '10px', textAlign: 'center' }}>
              <FormatTranslation id="common:youAreWatchingTeaserVideo" />
            </p>
          </>
        )}
        {video.isSaleVideo && !video.isBought && !video.trailer && (
          <img className={style['video-thumbnail']} src={video?.thumbnail ? video?.thumbnail : '/no-image.jpg'} alt="" />
        )}
      </div>

      {video?.isSaleVideo && !video?.isBought && (
        <div style={{ margin: '10px 0' }}>
          <Alert
            message={`${t('common:toViewFullContentPleaseBuyThisVideo')}!`}
            type="error"
          />
        </div>
      )}
      <div className={style['video-info']}>
        <div className={style['video-description']}>
          {video?.description || <FormatTranslation id="common:errNoVideoDescription" />}
        </div>
      </div>
      <div className={style['auction-container']}>
        <Row>
          <Col xs={24} sm={24} lg={24}>
            <div className="title">
              {' '}
              <h1>Auction</h1>
            </div>
          </Col>
          <Col xs={12} sm={12} lg={8}>
            <div className="info-item">
              <strong>
                Current Price -
                {' '}
                {currentPrice}
                {' '}
                Tokens
              </strong>
            </div>
          </Col>
          <Col xs={12} sm={12} lg={8}>
            <div className="info-item">
              <strong>
                End Time -
                {' '}
                <Countdown date={video?.auctionStatus !== 'ended' ? moment(video.auctionEnd).toDate() : moment().toDate()} renderer={renderCountDown} />
              </strong>
            </div>
          </Col>
          <Col className="bidding-btn" xs={24} sm={24} lg={8}>
            <Button onClick={() => bidding()}>Click here to bidding</Button>
          </Col>
          <Col xs={24} sm={24} lg={24}>
            <h2 className="top-bidding">Top 10 bidding</h2>
          </Col>
          <Col xs={24} sm={24} lg={24}>
            <BiddingList list={list} />

          </Col>
        </Row>
      </div>
      <Popup
        ref={popupRef}
        title={`Bidding ${video.title}`}
        content={(
          <div>
            <strong>{t('common:enterTokenToBid')}</strong>
            <Input type="number" onChange={(evt) => setBiddingPrice(evt.target.value as any)} />
          </div>
          )}
        onOk={handleClickBidding}
      />
    </div>
  );
}

AuctionPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token || '' };
    const resp = await videoService.userFindAuctionVideoById(query.id, headers);
    if (!resp?.data.isAuction) return redirect('/404', ctx);
    return {
      data: resp.data
    };
  } catch {
    return redirect('/404', ctx);
  }
};

export default connector(AuctionPage);
