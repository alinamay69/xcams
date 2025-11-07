import './index.module.less';

import { CloseCircleOutlined, UploadOutlined } from '@ant-design/icons';
import FormInputItem from '@components/common/base/input-item-list';
import GalleiresSelect from '@components/common/base/select/galleries';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Form,
  Input,
  Modal,
  Radio,
  Space,
  Tooltip,
  Upload
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import Router from 'next/router';
import React from 'react';
import { IPerformerPhoto } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

interface IProps {
  photo?: Partial<IPerformerPhoto>;
  onFinish(data: any): Function;
  loading: boolean;
}

const imageStyle: React.CSSProperties = {
  height: 225,
  width: 225,
  objectFit: 'cover',
  marginTop: 10,
  display: 'block'
};

const initialValues: Partial<IPerformerPhoto> = {
  description: '',
  status: 'draft'
};

const PERFORMER_PHOTO_STATUS = [
  { key: 'draft', name: formatMessage('draft') },
  { key: 'active', name: formatMessage('active') },
  { key: 'inactive', name: formatMessage('inactive') }
];

function FormPhoto({ onFinish, loading, photo = {} }: IProps) {
  const [form] = Form.useForm();
  const formInput: FormItemProps[] = [
    {
      name: 'title',
      label: formatMessage('title'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errInputPhotoTitle')}!`
        }
      ],
      children: <Input placeholder={formatMessage('titlePhoto')} />
    },
    {
      name: 'galleryId',
      label: formatMessage('gallery'),
      rules: [{ required: true, message: `${formatMessage('errSelectGallery')}!` }],

      children: <GalleiresSelect form={form} defaultGalleryId={photo.galleryId} />
    },
    {
      name: 'description',
      label: formatMessage('description'),
      children: <Input.TextArea placeholder={formatMessage('titleDescription')} />
    },
    {
      name: 'status',
      label: formatMessage('status'),
      children: (
        <Radio.Group>
          {PERFORMER_PHOTO_STATUS.map((status) => (
            <Radio value={status.key} key={status.key}>
              {status.name}
            </Radio>
          ))}
        </Radio.Group>
      )
    }
  ];
  const [file, setFile] = React.useState(photo.photo ? photo.photo.url : null);

  const [statePreview, setPreview] = React.useState(false);
  const onPreview = () => {
    setPreview(!statePreview);
  };
  const onFileChange = (info) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setFile(e.target.result as string);
    };
    reader.readAsDataURL(info.fileList[0].originFileObj);
    return false;
  };
  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={onFinish}
      name="photoCreatingForm"
      initialValues={{
        ...initialValues,
        ...photo
      }}
      layout="vertical"
    >
      <FormInputItem fields={formInput} />
      <Form.Item name="photo" label={formatMessage('photoFile')}>
        <Upload
          showUploadList={false}
          accept="image/*"
          customRequest={() => true}
          onChange={onFileChange}
        >
          <Button>
            <UploadOutlined />
            {' '}
            <FormatTranslation id="common:uploadFile" />
          </Button>
        </Upload>
      </Form.Item>
      {file && (
        <Form.Item>
          <img src={file} style={imageStyle} alt="" />
        </Form.Item>
      )}
      <Form.Item {...tailFormItemLayout}>
        {file && (
          <Button onClick={onPreview} type="link" className="click-to-preview">
            <img src={file} style={imageStyle} alt="" />

            <Tooltip title="Preview image">
              <span className="hide-icon-eyes"><img src="/icons/eye.svg" alt="" style={{ width: '30px', height: '30px' }} /></span>
            </Tooltip>
          </Button>
        )}
        {statePreview === true && (
        <Modal
          width={650}
          visible={statePreview}
          footer={false}
          onCancel={() => onPreview()}
          closeIcon={<CloseCircleOutlined style={{ backgroundColor: '#fff', padding: '3px' }} />}
        >
          <img src={file} style={{ width: '600px', height: '800px' }} alt="" />
        </Modal>
        )}
        <Space>
          <Button type="primary" htmlType="submit" disabled={loading} loading={loading}>
            <FormatTranslation id="common:saveChanges" />
          </Button>
          <Button type="primary" onClick={() => Router.back()}>
            <FormatTranslation id="common:back" />
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default FormPhoto;
