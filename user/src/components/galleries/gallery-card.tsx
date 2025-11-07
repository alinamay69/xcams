import { generateToken } from '@components/performer-assets/video-carousel/video-item';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import React, { PureComponent } from 'react';
import { IPerformerGallery } from 'src/interfaces';

import style from './gallery-card.module.less';

interface P {
  gallery: IPerformerGallery;
  onHandlePurchase: Function;
}

export default class GalleryCard extends PureComponent<P> {
  render() {
    const { gallery, onHandlePurchase } = this.props;
    const {
      isSale, token, coverPhoto, name, numOfItems, isAuction, isBought, auctionStatus
    } = gallery;
    // To-do: Should create separate component
    // const renderPriceTag = () => ((isSale && token) ? (
    //   <Tag color={defaultColor.primaryColor}>
    //     <NumberFormat value={token} suffix=" tokens" />
    //   </Tag>
    // ) : (
    //   <Tag className="upercase">
    //     <FormatTranslation id="common:free" />
    //   </Tag>
    // ));
    return (
      <div
        className={style['gallery-card']}
        aria-hidden
        onClick={() => {
          onHandlePurchase(gallery, 'gallery');
        }}
      >
        <div className="gallery-thumb">
          <span className="value">{generateToken(token, isSale, isAuction, isBought, auctionStatus)}</span>
          <img src={coverPhoto?.thumbnails[0] || '/no-image.jpg'} alt="" />
          <span className="count">
            <FormatTranslation id="common:images" />
            {' '}
            :
            {' '}
            {numOfItems}
          </span>
        </div>
        <div className="gallery-info">
          <span className="name">{name}</span>
        </div>
      </div>
    );
  }
}
