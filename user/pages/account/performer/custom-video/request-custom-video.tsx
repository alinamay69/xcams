import { UploadOutlined } from '@ant-design/icons';
import UserRequestCustomVideoList from '@components/custom-video-request/request-custom-video-list';
import { getResponseError, getSearchData } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import {
  Button, message, Modal, Upload
} from 'antd';
import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { IUserRequestCustomVideo } from 'src/interfaces';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function RequestCustomVideoFromUserPage() {
  const [query, setQuery] = useState({
    limit: 10,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc',
    filter: {}
  });
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [searching, setSearch] = useState(false);
  const [visibleUpload, setVisible] = useState(false);
  const [videoFIle, setVideoFile] = React.useState([]);
  const [customVideoRequest, setCustomVideoRequest] = useState(null);

  const getData = async () => {
    const {
      filter, limit, sort, sortBy, offset
    } = query;
    try {
      const resp = await customVideoService.getRequestFromUser({
        ...filter,
        limit,
        offset,
        sortBy,
        sort,
        status: 'pending'
      });
      await setData(resp.data.data);
      setTotal(resp.data.total);
    } catch (e) {
      const err = Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setSearch(false);
    }
  };

  const submit = async () => {
    try {
      const resp = await customVideoService.uploadVideo('/custom-video/upload', {
        video: videoFIle[0],
        customVideoRequest,
        title: customVideoRequest.customVideoInfo.title,
        isSaleVideo: true,
        token: customVideoRequest.customVideoInfo.price,
        description: customVideoRequest.customVideoInfo.description,
        performerId: customVideoRequest.customVideoInfo.performerId
      });
      await customVideoService.approveRequest({ ...customVideoRequest, status: 'approve', fileId: resp.data.fileId }, customVideoRequest._id);
      setVisible(false);
      getData();
      setVideoFile([]);
      message.success('Approved request and sent video to model');
    } catch (e) {
      message.error(getResponseError(e));
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const onChange = async (pagination, filters, sorter) => {
    const oldState = query;
    await setQuery(getSearchData(pagination, filters, sorter, oldState));
    getData();
  };

  const onReject = async (id: string) => {
    if (!window.confirm('Are you sure reject this request?')) {
      return false;
    }

    try {
      await customVideoService.rejectRequest({ status: 'reject' }, id);
      message.success('Request rejected!');
      getData();
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
    return {};
  };

  const onApprove = async (value: IUserRequestCustomVideo) => {
    setVisible(true);
    setCustomVideoRequest(value);
  };

  const onVideoFileChange = ({ file }) => {
    setVideoFile([{ ...file, status: 'success', percent: 100 }]);
  };

  const onCancel = () => {
    setVisible(false);
    setVideoFile([]);
  };

  return (
    <div className={style['custom-video-page']}>
      <PageTitle title="User custom video requests" />
      <PageHeader
        title="Request custom video from user"
      />
      <UserRequestCustomVideoList
        customVideoRequests={data}
        searching={searching}
        total={total}
        onChange={onChange.bind(this)}
        pageSize={query.limit}
        reject={onReject.bind(this)}
        approve={onApprove.bind(this)}
      />
      <Modal
        title="Send video for user"
        visible={visibleUpload}
        onCancel={onCancel}
        onOk={submit}
      >
        <Upload
          showUploadList={{
            showRemoveIcon: false,
            showPreviewIcon: true,
            showDownloadIcon: false
          }}
          listType="picture"
          fileList={videoFIle}
          accept="video/*"
          customRequest={() => true}
          onChange={onVideoFileChange}
        >
          <Button>
            <UploadOutlined />
            {' '}
            Upload video for user
          </Button>
        </Upload>
      </Modal>
    </div>
  );
}

RequestCustomVideoFromUserPage.authenticate = true;
RequestCustomVideoFromUserPage.layout = 'primary';

export default (RequestCustomVideoFromUserPage);
