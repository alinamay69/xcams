import { SelectCustomVideoDropdown } from '@components/custom-video-request/custom-video-dropdown';
import { getResponseError } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import {
  Button,
  Form, Input, InputNumber, message
} from 'antd';
import { useForm } from 'antd/lib/form/Form';
import TextArea from 'antd/lib/input/TextArea';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useState } from 'react';

const formItemLayout = {
  labelCol: {
    xs: {
      span: 2
    },
    sm: {
      span: 2
    }
  },
  wrapperCol: {
    xs: {
      span: 22
    },
    sm: {
      span: 22
    }
  }
};

const tailFormItemLayout = {
  wrapperCol: {
    xs: {
      span: 24,
      offset: 4
    },
    sm: {
      span: 16,
      offset: 4
    }
  }
};

interface IProps {
  performerId: string;
}

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function UserCustomVideoRequestPage({ performerId }: IProps) {
  const [customVideoInfo, setCustomVideoInfo] = useState(null);
  const router = useRouter();
  const [form] = useForm();

  const selectVideo = async (id) => {
    try {
      const resp = await customVideoService.findById(id);
      setCustomVideoInfo(resp.data);
      form && form.setFieldsValue({ description: resp.data.description, price: resp.data.price, customVideoId: resp.data._id });
    } catch (e) {
      message.error(getResponseError(e));
    }
  };

  const onRequestCustomVideo = async (data: any) => {
    try {
      const newData = {
        ...data,
        performerId,
        performerNote: data.description
      };
      await customVideoService.userRequestCustomVideo(newData);
      message.success('Sent request custom video for performer!');
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (e) {
      message.error(getResponseError(e));
    }
  };

  return (
    <div>
      <PageTitle title="Custom video request" />
      <PageHeader title="Send custom video request" />
      <Form
        {...formItemLayout}
        form={form}
        initialValues={customVideoInfo ? {
          description: customVideoInfo.description,
          price: customVideoInfo.price
        } : null}
        onFinish={onRequestCustomVideo.bind(this)}
      >
        <Form.Item
          name="customVideoId"
          label="Custom Video"
          rules={[{ required: true }]}
        >
          <SelectCustomVideoDropdown
            performerId={performerId}
            onSelect={(e) => selectVideo(e)}
          />
        </Form.Item>
        {customVideoInfo && (
          <>
            <Form.Item
              name="description"
              label="Description"
            >
              <Input disabled placeholder="description" />
            </Form.Item>
            <Form.Item
              name="price"
              label="Price"
            >
              <InputNumber disabled min={1} />
            </Form.Item>
          </>
        )}
        <Form.Item
          label="Message"
          name="userNote"
        >
          <TextArea />
        </Form.Item>
        <Form.Item {...tailFormItemLayout}>
          <Button
            htmlType="submit"
            type="primary"
            className="btn-submit"
          >
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

UserCustomVideoRequestPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    return {
      performerId: query.performerId
    };
  } catch (e) {
    return message.error(getResponseError(e));
  }
};

export default UserCustomVideoRequestPage;
