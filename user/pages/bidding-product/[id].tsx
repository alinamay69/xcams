import 'react-responsive-carousel/lib/styles/carousel.min.css';

import BiddingList from '@components/auction/auction-bidding-list';
import ListItem from '@components/common/base/list-item';
import Popup from '@components/common/base/popup';
import PageHeader from '@components/common/layout/page-header';
import SeoMetaHead from '@components/common/seo-meta-head';
import { updateCurrentUserBalance } from '@redux/user/actions';
import { biddingProductService } from '@services/bidding-product.servicce';
import {
  Button,
  Col,
  Input,
  List,
  message,
  Row
} from 'antd';
import moment from 'moment';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import Countdown from 'react-countdown';
import { connect, ConnectedProps } from 'react-redux';
import { IProduct } from 'src/interfaces';
import {
  capitalizeFirstLetter,
  getResponseError, redirect
} from 'src/lib';
import { productService } from 'src/services';

import styles from './bidding-product.module.less';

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
  product: IProduct;
}

function BiddingProductPage({
  product,
  loggedIn,
  currentUser,
  dispatchUpdateCurrentUserBalance
}: IProps & PropsFromRedux) {
  const router = useRouter();
  const popupRef = useRef<any>(null);
  const [currentPrice, setCurrentPrice] = useState(product.minBidIncrement || 0);
  const [list, setList] = useState([]);
  const limit = 10;
  const { t } = useTranslation();
  const [biddingPrice, setBiddingPrice] = useState(product.price + product.minBidIncrement);
  const {
    name, description, type, stock
  } = product;

  const dataSource = [
    { title: t('common:name'), description: name },
    { title: t('common:description'), description },
    type === 'physical' && { title: 'Number of items', description: stock }
  ];

  const getListBidding = async (productId: any) => {
    try {
      const resp = await biddingProductService.searchBidding({
        limit,
        objectId: productId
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

    if ((product.type === 'physical' && !currentUser.deliveryAddress) || (product.type === 'physical' && !currentUser.postalCode)) {
      message.error('Please update delivery address and postal code in your profile to be able to participate in product auction!');
      return;
    }

    if (!biddingPrice) {
      message.error('Please enter bidding price!');
      return;
    }

    if (currentUser.balance < currentPrice + product.minBidIncrement) {
      message.error(`You need at least $${currentPrice + product.minBidIncrement} to offer a bid`);
      return;
    }

    try {
      const payload = {
        objectId: product._id,
        objectType: 'product',
        price: Number(biddingPrice),
        performerId: product.performerId
      };
      await biddingProductService.create(payload);
      message.success('Bidding successfully');
      setCurrentPrice(biddingPrice);
      dispatchUpdateCurrentUserBalance(-1 * biddingPrice);
      popupRef.current.setVisible(false);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const getMaxBidding = async (productId: any) => {
    try {
      const resp = await biddingProductService.getMaxPrice(productId);
      if (resp.data > 0) {
        setCurrentPrice(resp.data);
      }
    } catch (e) {
      message.error('An error occurred, please try again');
    }
  };

  useEffect(() => {
    if (product) {
      getMaxBidding(product._id);
      getListBidding(product._id);
      const intervalId = setInterval(() => {
        getMaxBidding(product._id);
        getListBidding(product._id);
      }, 5000); // in milliseconds
      return () => clearInterval(intervalId);
    }
    return null;
  }, [product]);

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
    <div className={styles['product-detail-page']}>
      <SeoMetaHead item={product} />
      <PageHeader title={`${capitalizeFirstLetter(name)}`} />

      <div className={styles['section-thumbnail']}>
        <img
          alt=""
          src={product.image || '/no-image.jpg'}
          style={{ objectFit: 'contain', width: '100%' }}
        />
      </div>

      <List
        dataSource={dataSource}
        renderItem={(item) => (
          <ListItem description={item.description} title={item.title} />
        )}
      />

      <div className={styles['auction-container']}>
        <Row>
          <Col xs={24} sm={24} lg={24}>
            <div className={styles.title}>
              {' '}
              <h1>Auction</h1>
            </div>
          </Col>
          <Col xs={12} sm={12} lg={8}>
            <div className={styles['info-item']}>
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
            <div className={styles['info-item']}>
              <strong>
                End Time -
                {' '}
                <Countdown date={product?.auctionStatus !== 'ended' ? moment(product.auctionEnd).toDate() : moment().toDate()} renderer={renderCountDown} />
              </strong>
            </div>
          </Col>
          <Col className={styles['bidding-btn']} xs={24} sm={24} lg={8}>
            <Button onClick={() => bidding()}>Click here to bidding</Button>
          </Col>
          <Col xs={24} sm={24} lg={24}>
            <h2 className={styles['top-bidding']}>Top 10 bidding</h2>
          </Col>
          <Col xs={24} sm={24} lg={24}>
            <BiddingList list={list} />

          </Col>
        </Row>
      </div>
      <Popup
        ref={popupRef}
        title={`Bidding ${product.name}`}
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

BiddingProductPage.authenticate = false;
BiddingProductPage.layout = 'public';
BiddingProductPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    if (query.data) return { data: JSON.parse(query.data) };
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token };
    const resp = await productService.userGetDetails(query.id, headers);
    if (!resp?.data.isAuction) return redirect('/404', ctx);
    return {
      product: resp.data
    };
  } catch {
    return redirect('/404', ctx);
  }
};

export default connector(BiddingProductPage);
