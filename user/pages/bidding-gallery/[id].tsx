import 'react-responsive-carousel/lib/styles/carousel.min.css';

import BiddingList from '@components/auction/auction-bidding-list';
import Popup from '@components/common/base/popup';
import SeoMetaHead from '@components/common/seo-meta-head';
import { updateCurrentUserBalance } from '@redux/user/actions';
import { biddingGalleryService } from '@services/bidding-gallery.service';
import {
  Button,
  Col,
  Input,
  List,
  message,
  Row
} from 'antd';
import moment from 'moment';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import Countdown from 'react-countdown';
import { connect, ConnectedProps } from 'react-redux';
import { IPerformerGallery, IPhoto } from 'src/interfaces';
import { capitalizeFirstLetter, getResponseError, redirect } from 'src/lib';
import { galleryService, photoService } from 'src/services';

import style from './index.module.less';

const ListItem = dynamic(() => import('@components/common/base/list-item'));
const Loader = dynamic(() => import('@components/common/base/loader'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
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

interface IProps {
  data: IPerformerGallery;
}

function BiddingGalleryPage({
  data,
  loggedIn,
  currentUser,
  dispatchUpdateCurrentUserBalance
}: IProps & PropsFromRedux) {
  const [photos, setPhotos] = useState<IPhoto[]>([]);
  const [searching, setSearching] = useState(false);
  const [gallery] = useState(data);
  const [limit] = useState(12);
  const [success] = useState(true);
  const [loading] = useState(false);
  const { t } = useTranslation();
  const router = useRouter();
  const popupRef = useRef<any>(null);
  const [currentPrice, setCurrentPrice] = useState(gallery.minBidIncrement || 0);
  const [list, setList] = useState([]);
  const [biddingPrice, setBiddingPrice] = useState(gallery.price + gallery.minBidIncrement);
  const {
    name, description, numOfItems
  } = data;

  const dataSource = [
    {
      title: t('common:name'),
      description: name
    },
    { title: t('common:description'), description },
    { title: t('common:photos'), description: numOfItems }
  ];

  const responseError = async (e) => {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  };

  const getPhotosByGallery = async () => {
    try {
      setSearching(true);
      const [resp] = await Promise.all(
        [photoService.searchByGallery(data._id, {
          limit,
          offset: 0
        })
        ]
      );
      setPhotos([resp.data.data.pop()]);
    } catch (error) {
      responseError(error);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    getPhotosByGallery();
  }, []);

  const getListBidding = async () => {
    try {
      const resp = await biddingGalleryService.searchBidding({
        limit,
        objectId: gallery._id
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
    if (currentUser.balance < currentPrice + gallery.minBidIncrement) {
      message.error(`You need at least $${currentPrice + gallery.minBidIncrement} to offer a bid`);
      return;
    }
    try {
      const payload = {
        objectId: gallery._id,
        objectType: 'gallery',
        price: Number(biddingPrice),
        performerId: gallery.performerId
      };
      await biddingGalleryService.create(payload);
      message.success('Bidding successfully');
      dispatchUpdateCurrentUserBalance(-1 * biddingPrice);
      setCurrentPrice(biddingPrice);
      popupRef.current.setVisible(false);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const getMaxBidding = async () => {
    try {
      const resp = await biddingGalleryService.getMaxPrice(gallery._id);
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
  }, [gallery]);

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
    <div className="photo-page">
      <SeoMetaHead item={data} canonical={`/photos/${data._id}`} />
      <PageHeader
        title={`${capitalizeFirstLetter(name)}`}
      />
      {success && !loading && (
      <div className={style['photo-carousel-content']}>
        {searching && (<Loader spinning fullScreen={false} />)}
        {photos.map((p) => (
          <div key={p._id}>
            <img
              alt=""
              src={p.photo.url}
              style={{ objectFit: 'contain', width: '100%' }}
            />
            <p className="legend">{p.title}</p>
          </div>
        ))}
        <List
          dataSource={dataSource}
          renderItem={(item) => (
            <ListItem description={item.description} title={item.title} />
          )}
        />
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
                  <Countdown date={gallery?.auctionStatus !== 'ended' ? moment(gallery.auctionEnd).toDate() : moment().toDate()} renderer={renderCountDown} />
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
          title={`Bidding ${gallery.name}`}
          content={(
            <div>
              <strong>{t('common:enterTokenToBid')}</strong>
              <Input type="number" onChange={(evt) => setBiddingPrice(evt.target.value as any)} />
            </div>
          )}
          onOk={handleClickBidding}
        />
      </div>
      )}

    </div>
  );
}

BiddingGalleryPage.authenticate = false;
BiddingGalleryPage.layout = 'public';
BiddingGalleryPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    if (query.data) return { data: JSON.parse(query.data) };
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token };
    const resp = await galleryService.publicDetails(query.id, headers);
    if (!resp?.data.isAuction) return redirect('/404', ctx);
    return {
      data: resp.data
    };
  } catch {
    return redirect('/404', ctx);
  }
};

export default connector(BiddingGalleryPage);
