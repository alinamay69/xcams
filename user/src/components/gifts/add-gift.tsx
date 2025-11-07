import { Button, Form, Input, InputNumber, Modal, Upload, message } from 'antd';
import styles from './add-gift.module.less';
import React, { useEffect, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { giftService } from '@services/gift.service';
import { TOKEN } from '@services/api-request';
import cookie from 'js-cookie';
import { useForm } from 'antd/lib/form/Form';

const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20, offset: 4 }
};

interface IProps {
  handleOnFinish: Function;
  submiting: boolean;
  openModal: Function;
  handleCloseModal: Function;
  visible: boolean;
}

const AddGift = ({
  handleOnFinish,
  submiting,
  openModal,
  handleCloseModal,
  visible
}: IProps) => {
  const [form] = useForm();
  const [giftImageId, setGiftImageId] = useState('');
  const [giftImageUrl, setGiftImageUrl] = useState('');
  const [giftUploading, setGiftUploading] = useState(false);

  const handleChange = ({ file }) => {
    if (file.status === 'uploading') {
      setGiftUploading(true);
      return;
    }

    if (file.status === 'done') {
      setGiftUploading(false)
      if (file.response) {
        setGiftImageUrl(file.response.data.url);
        setGiftImageId(file.response.data._id)
      }
    }
  }

  return (
    <>
      <Button
        type="primary"
        loading={submiting}
        disabled={submiting}
        className={styles['btn-add-gift']}
        onClick={() => openModal()}
      >
        <PlusOutlined style={{ fontSize: 30 }} />
      </Button>
      <Modal
        width={400}
        visible={visible}
        title="Create a new gift"
        footer={null}
        onCancel={() => {
          form.resetFields();
          handleCloseModal(giftImageId);
        }}
      >
        <Form
          form={form}
          onFinish={async (data) => {
            const allData = {
              giftImageUrl,
              giftImageId,
              name: data.name,
              price: data.price
            }

            await handleOnFinish(allData);
            form.resetFields();
          }}
        >
          <Form.Item rules={[{ required: true, message: 'Required'}]} name="name" label="Name" required labelCol={layout.labelCol}>
            <Input placeholder='Please enter gift name' />
          </Form.Item>
          <Form.Item rules={[{ required: true, message: 'Required'}]} name="price" label="Price" required labelCol={layout.labelCol}>
            <InputNumber placeholder='Please enter price' min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="gift" required wrapperCol={layout.wrapperCol}>
            <Upload
              name="gift"
              accept="image/*"
              listType="picture"
              disabled={submiting}
              onChange={(file) => handleChange(file)}
              action={giftService.getGiftUploadUrl()}
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: true,
                showDownloadIcon: false
              }}
              headers={{
                Authorization: typeof window !== 'undefined' ? cookie.get(TOKEN) : ''
              }}
            >
              <Button type="default">
                Upload
              </Button>
            </Upload>
          </Form.Item>
          <Form.Item wrapperCol={layout.wrapperCol}>
            <Button
              type="primary"
              htmlType="submit"
              loading={giftUploading}
              disabled={giftUploading}
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default AddGift;