/* eslint-disable no-return-assign */

import {
  LikeOutlined
} from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import Loader from '@components/common/base/loader';
import ProfileCard from '@components/performer/profile-card';
import ModalBuyAssets from '@components/performer-assets/common/modal-buy-assets';
import {
  createComment,
  deleteComment,
  getComments,
  moreComment
} from '@redux/comment/actions';
import {
  updatePerformerAsset
} from '@redux/performer/actions';
import { updateCurrentUserBalance } from '@redux/user/actions';
import {
  Button, Col,
  Divider,
  message, Row, Tooltip
} from 'antd';
import Head from 'next/head';
// import NumberFormat from '@components/common/layout/numberformat';
// import Router from 'next/router';
import nextCookie from 'next-cookies';
import Error from 'pages/_error';
import React, { PureComponent } from 'react';
import { connect } from 'react-redux';
import {
  IPerformer,
  IProduct,
  ISearch,
  IUIConfig,
  IUser
} from 'src/interfaces';
import {
  getResponseError,
  shortenLargeNumber
} from 'src/lib';
import {
  productService,
  // purchaseItemService,
  reactionService
} from 'src/services';

import s from './index.module.less';

interface IProps {
  ui: IUIConfig;
  isBrowser: boolean;
  loggedIn: boolean;
  data: IProduct;
  updateCurrentUserBalance: Function;
  currentUser: IUser;
  currentPerformer: IPerformer;
  commentState: any;
  getComments: Function;
  moreComment: Function;
  createComment: Function;
  deleteComment: Function;
  commentMapping: any;
  updatePerformerAsset: Function;
}
interface IStates {
  product: IProduct;
  loading: boolean;
  success: boolean;
  commentFilterQuery: ISearch;
}

class ProductDetailPage extends PureComponent<IProps, IStates> {
  static authenticate = false;

  static layout = 'public';

  private buyAssetsRef: any;

  // private popupRef;

  static async getInitialProps(ctx) {
    try {
      const { query } = ctx;
      if (query.data) return { data: JSON.parse(query.data), isBrowser: process.browser };
      if (query.id) {
        const { token } = nextCookie(ctx);
        const headers = { Authorization: token };
        const resp = await productService.userFindProductById(query.id, headers);

        return {
          data: resp.data,
          isBrowser: process.browser
        };
      }
    } catch {
      return {};
    }
    return {};
  }

  constructor(props: IProps) {
    super(props);
    this.state = {
      product: null,
      loading: true,
      success: false,
      commentFilterQuery: {
        limit: 12,
        offset: 0
      }
    };
  }

  componentDidMount() {
    const { data, isBrowser } = this.props;
    this.buyAssetsRef = React.createRef();

    isBrowser
      ? this.getProductDetail()
      : this.setState({ product: data, success: true, loading: false });
    this.getComment();
  }

  // async onOk() {
  //   const {
  //     currentUser,
  //     data,
  //     updateCurrentUserBalance: dispatchUpdateCurrentUserBalance
  //   } = this.props;
  //   try {
  //     if (!currentUser || !currentUser._id) {
  //       message.error('Please login to buy product!');
  //       return Router.push('/auth/login');
  //     }

  //     await purchaseItemService.purchaseProduct(data._id);
  //     this.popupRef && this.popupRef.setVisible(false);
  //     this.getProductDetail();
  //     const value = -1 * data.token;
  //     dispatchUpdateCurrentUserBalance(value);
  //   } catch (error) {
  //     this.responseError(error);
  //   }
  //   return undefined;
  // }

  async onReaction(
    action: string
  ) {
    const { product } = this.state;
    const { currentUser } = this.props;
    if (!currentUser || !currentUser._id) {
      message.error('Please login');
      return;
    }

    try {
      const postData = {
        objectId: product._id,
        action,
        objectType: 'product'
      };
      switch (action) {
        case 'like': product.isLiked ? await reactionService.delete(postData) : await reactionService.create(postData);
          break;
        default: break;
      }
      if (action === 'like') {
        this.setState({
          product: {
            ...product,
            isLiked: !product.isLiked,
            stats: {
              ...product.stats,
              likes: product.stats.likes + (!product.isLiked ? 1 : -1)
            }
          }
        });
      }
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    }
  }

  onBoughtAssetSuccess(type, id, payload) {
    const { updatePerformerAsset: dispatchUpdatePerformerAsset } = this.props;
    dispatchUpdatePerformerAsset({ type, id, payload });
  }

  getComment() {
    const { data, getComments: dispatchGetComments } = this.props;
    const { commentFilterQuery: { limit, offset } } = this.state;
    dispatchGetComments({
      objectId: data._id,
      limit,
      offset
    });
  }

  async getProductDetail() {
    const { data } = this.props;
    this.setState({ success: false, loading: true });

    try {
      const resp = await productService.userFindProductById(data._id);

      this.setState({ product: resp.data, success: true });
    } catch (error) {
      this.responseError(error);
    } finally {
      this.setState({ loading: false });
    }
  }

  // purchase() {
  //   const { loggedIn } = this.props;
  //   if (!loggedIn) return message.error('Please login to buy this video!');

  //   this.popupRef && this.popupRef.setVisible(true);
  //   return undefined;
  // }

  // download() {
  //   const { product } = this.state;
  //   if (!product) return;

  //   if (product.isBought || !product.isSaleVideo) {
  //     const e = document.createElement('a');
  //     e.href = video.video.url;
  //     e.target = '_blank';
  //     document.body.appendChild(e);
  //     e.click();
  //   }
  // }

  // async showAssetToBuy(type: PERFORMER_ASSETS_TYPE, item) {
  //   console.log('type', type);
  //   console.log('item', item);

  //   if (item.isBought) {

  //   }

  //   this.buyAssetsRef.showModalBuyAssets(item, type);
  // }

  async responseError(e) {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  }

  async deleteComment(item) {
    const { deleteComment: handleDelete } = this.props;
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  }

  async moreComment() {
    const { moreComment: handleLoadMore } = this.props;
    const { commentFilterQuery, product } = this.state;
    await this.setState({
      commentFilterQuery: {
        ...commentFilterQuery,
        offset: commentFilterQuery.limit + commentFilterQuery.offset
      }
    });
    handleLoadMore({
      limit: commentFilterQuery.limit,
      offset: commentFilterQuery.limit + commentFilterQuery.offset,
      objectId: product._id
    });
  }

  render() {
    const {
      product, success, loading
    } = this.state;

    const {
      data,
      ui,
      currentUser, commentMapping, createComment: handleCreateComment
    } = this.props;

    const comments = product?._id && commentMapping[product._id] ? commentMapping[product?._id].items : [];
    const fetchingComment = product?._id && commentMapping[product._id] ? commentMapping[product._id].requesting : false;
    const totalComments = product?._id && commentMapping[product._id] ? commentMapping[product?._id].total : product?.stats.comments;

    if (!data) return <Error statusCode={404} />;

    return (
      <>
        <Head>
          <title>{product && product.name ? `Product ${product?.name}` : 'Product'}</title>
          <meta name="keywords" content={product && product.description} />
          <meta name="description" content={product && product.description} />
          {/* OG tags */}
          <meta
            property="og:title"
            content={`${ui?.siteName} | Product ${product?.name || ''}`}
            key="title"
          />
          <meta property="og:image" content={product && product.image} />
          <meta property="og:keywords" content={product && product.description} />
          <meta
            property="og:description"
            content={product && product.description}
          />
        </Head>
        <div className={s['product-detail-page']}>
          {!loading && success ? (
            <>
              {product && (
                <Row>
                  <Col md={6} xs={24}>
                    <img style={{ width: '250px', height: '250px', borderRadius: '10px' }} src={product.image} alt="" />
                  </Col>
                  <Col md={18} xs={24}>
                    <div style={{ color: '#ff0066', fontSize: '18px', fontWeight: 'bold' }}>{product.name}</div>
                    <div>
                      <span style={{ fontWeight: 'bold' }}>Type:</span>
                      {' '}
                      {product.type}
                    </div>
                    <div>
                      <span style={{ fontWeight: 'bold' }}>Price:</span>
                      {' '}
                      {product.token}
                      {' '}
                      tokens
                    </div>
                    <div className={s['product-description']}>
                      {product?.description || 'No product description'}
                    </div>
                    <div className={s['product-stats']}>
                      <Tooltip title={product?.isLiked === true ? 'Unlike' : 'Like'}>
                        <Button
                          className={product?.isLiked === true ? 'react-btn active' : 'react-btn'}
                          onClick={this.onReaction.bind(this, 'like')}
                        >
                          <span>
                            {shortenLargeNumber(product?.stats?.likes || 0)}
                            {' '}
                            <LikeOutlined />
                          </span>
                        </Button>
                      </Tooltip>

                      <Button
                        type="primary"
                        onClick={() => { this.buyAssetsRef.showModalBuyAssets(product, 'product'); }}
                      >
                        Buy Product
                      </Button>
                    </div>
                  </Col>
                </Row>
              )}

              <ModalBuyAssets
                ref={(ref) => {
                  this.buyAssetsRef = ref;
                }}
                onSucess={this.onBoughtAssetSuccess.bind(this)}
                {...this.props}
              />
              <div style={{ paddingTop: '20px' }}>
                <CommentForm
                  creator={currentUser}
                  onSubmit={handleCreateComment.bind(this)}
                  objectId={product?._id}
                  objectType="product"
                  requesting={false}
                />
              </div>
              <p>{`Comments (${product?.stats?.comments || 0})`}</p>
              <ListComments
                key={`list_comments_${product?._id}_${comments.length}`}
                requesting={fetchingComment}
                comments={comments}
                total={totalComments}
                onDelete={this.deleteComment.bind(this)}
                user={currentUser}
                canReply
              />
              { comments.length < totalComments && (
                <p className="text-center">
                  <a aria-hidden onClick={this.moreComment.bind(this)}>More comments...</a>
                </p>
              )}
              <Divider />
              {data?.performer && (
              <ProfileCard
                placeholderAvatarUrl={ui?.placeholderAvatarUrl}
                performer={data.performer}
                searching={loading}
              />
              )}
            </>
          ) : (
            <Loader spinning />
          )}
        </div>
      </>
    );
  }
}

const mapStates = (state) => ({
  ui: state.ui,
  loggedIn: state.auth.loggedIn,
  currentUser: state.user.current,
  currentPerformer: state.performer.current,
  commentMapping: { ...state.comment.commentMapping }

});
const mapDispatchs = {
  updateCurrentUserBalance,
  getComments,
  moreComment,
  createComment,
  deleteComment,
  updatePerformerAsset
};

export default connect(mapStates, mapDispatchs)(ProductDetailPage);
