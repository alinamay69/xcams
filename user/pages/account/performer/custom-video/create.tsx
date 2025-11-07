import CustomVideoRequestForm from '@components/performer/custom-video-request-form';
import { getResponseError } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import {
  message
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useState } from 'react';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function PerformerCustomVideoCreate() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const onFinish = async (data) => {
    try {
      setSubmitting(true);
      await customVideoService.create(data);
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
      <PageTitle title="Create video request" />
      <PageHeader title="Create a custom video request" />
      <CustomVideoRequestForm submitting={submitting} onFinish={onFinish.bind(this)} />
    </div>

  );
}

PerformerCustomVideoCreate.authenticate = true;
PerformerCustomVideoCreate.layout = 'primary';

export default (PerformerCustomVideoCreate);
