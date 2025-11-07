import CustomVideoRequestForm from '@components/performer/custom-video-request-form';
import { getResponseError } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import {
  message
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { ICustomVideoRequest } from 'src/interfaces';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

interface IProps {
  id: string;
  customVideoRequest: ICustomVideoRequest
}

function PerformerCustomVideoUpdate({ id, customVideoRequest }: IProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const onFinish = async (data) => {
    try {
      setSubmitting(true);
      await customVideoService.update(data, id);
      message.success('Created custom request!');
      router.back();
    } catch (e) {
      setSubmitting(false);
      const err = getResponseError(e);
      message.error(err);
    }
  };

  return (
    <div>
      <PageTitle title="Update video request" />
      <PageHeader title="Update a custom video request" />
      <CustomVideoRequestForm submitting={submitting} onFinish={onFinish.bind(this)} customVideoRequest={customVideoRequest} />
    </div>
  );
}

PerformerCustomVideoUpdate.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    const customVideo = await customVideoService.findById(query.id);
    return {
      id: query.id,
      customVideoRequest: customVideo.data
    };
  } catch (e) {
    return message.error(e);
  }
};

PerformerCustomVideoUpdate.authenticate = true;
PerformerCustomVideoUpdate.layout = 'primary';

export default (PerformerCustomVideoUpdate);
