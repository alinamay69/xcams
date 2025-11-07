import { getResponseError } from '@lib/utils';
import {
  addMyGalleries,
  getMyGalleries,
  removeMyGalleries
} from '@redux/performer/actions';
import {
  Button, message,
  Radio,
  Space
} from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import {
  IDataResponse,
  IPerformerGallery,
  IResponse
} from 'src/interfaces';
import { galleryService } from 'src/services';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const GalleriesGrid = dynamic(() => import('@components/galleries/gallery-dashboard-grid'), { ssr: false });

interface IProps {
  data: IPerformerGallery[];
  total: number;
  searching: boolean;
  success: boolean;
  getMyGalleries: Function;
  removeMyGalleries: Function;
  addMyGalleries: Function;
}

function PerformerPhotoPage({
  data,
  total,
  searching,
  success,
  getMyGalleries: dispatchGetMyGalleries,
  removeMyGalleries: dispatchRemoveMyGalleries,
  addMyGalleries: dispatchAddMyGalleries
}: IProps) {
  const [limit] = useState(12);
  const [offset, setOffset] = useState(0);
  const { t } = useTranslation();

  const loadGalleries = () => {
    setOffset(0);
    dispatchGetMyGalleries({ limit, offset: 0 });
  };

  useEffect(() => {
    loadGalleries();
  }, []);

  const showError = async (e) => {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  };

  const onRemove = async (id: string) => {
    try {
      await galleryService.remove(id);
      message.success(`${t('common:removed')}!`);
      dispatchRemoveMyGalleries(id);
    } catch (e) {
      showError(e);
    }
  };
  const handleSearch = (value) => {
    if (value === 'isAuction') {
      dispatchGetMyGalleries({ limit, offset: 0, isAuction: true });
    } else {
      loadGalleries();
    }
  };

  const addGalleries = async () => {
    try {
      const newOffset = offset + limit;
      const resp: IResponse<IDataResponse<IPerformerGallery>> = await galleryService.search({ limit, offset: newOffset });
      dispatchAddMyGalleries(resp.data.data);
      setOffset(newOffset);
    } catch (e) {
      showError(e);
    }
  };

  const galleriesGridProps = {
    data,
    searching,
    success,
    total,
    hasMore: !searching && data.length < total,
    addGalleries: addGalleries.bind(this),
    remove: onRemove.bind(this),
    title: ''
  };

  return (
    <div className={style['performer-gallries-page']}>
      <PageTitle title={t('common:myGalleries')} />
      <PageHeader
        title={t('common:galleries')}
        extra={(
          <Space>
            <Button
              type="primary"
              onClick={() => Router.push('/account/performer/galleries/add')}
            >
              {t('common:addNewGallery')}
            </Button>
            <Button
              type="primary"
              onClick={() => Router.push('/account/performer/photos/add')}
            >
              {t('common:addNewPhoto')}
            </Button>
          </Space>
          )}
      />
      <div>
        <Radio.Group defaultValue="all" onChange={(evt) => handleSearch(evt.target.value)}>
          <Radio.Button value="all">All</Radio.Button>
          <Radio.Button value="isAuction">Auction</Radio.Button>
        </Radio.Group>
      </div>
      <GalleriesGrid {...galleriesGridProps} />
    </div>
  );
}

PerformerPhotoPage.authenticate = true;
PerformerPhotoPage.layout = 'primary';

const mapStateToProps = (state) => ({
  ...state.performer.assets.galleries
});
const mapDispatchs = {
  getMyGalleries,
  removeMyGalleries,
  addMyGalleries
};
export default connect(mapStateToProps, mapDispatchs)(PerformerPhotoPage);
