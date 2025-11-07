import { PlusOutlined } from '@ant-design/icons';
import FormInputItem from '@components/common/base/input-item-list';
import NumberFormat from '@components/common/layout/numberformat';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { IResponse } from '@services/api-request';
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  Radio,
  Row,
  Select,
  Space,
  Upload
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import { NamePath } from 'antd/lib/form/interface';
import moment from 'moment';
import Router from 'next/router';
import React, { useRef } from 'react';
import {
  IPerformer,
  IPerformerGallery,
  IPerformerPhotoPayload,
  IPhoto
} from 'src/interfaces';
import {
  formItemLayout, getBase64, getResponseError, tailFormItemLayout, unitPrices
} from 'src/lib';
import { photoService } from 'src/services';

import style from './index.module.less';

interface IProps {
  gallery?: Partial<IPerformerGallery>;
  performer?: IPerformer;
  onFinish(data: any): Function;
  remove?(id: string): Function;
  loading: boolean;
}

interface IFile {
  uid?: string;
  name?: string;
  status?: 'uploading' | 'done' | 'error' | 'removed';
  url?: string;
  thumbUrl?: string;
  originFileObj?: any;
}

// const imageStyle: React.CSSProperties = {
//   height: 225,
//   width: 225,
//   objectFit: 'cover',
//   marginTop: 10
// };

const initialValues: Partial<IPerformerGallery> = {
  description: '',
  isSale: false,
  status: 'draft',
  isAuction: false,
  auctionEnd: null
};

const PERFORMER_GALLERY_STATUS = [
  { key: 'draft', name: formatMessage('draft') },
  { key: 'active', name: formatMessage('active') },
  { key: 'inactive', name: formatMessage('inactive') }
];

function FormGallery({
  onFinish,
  loading,
  gallery = null,
  performer = null
}: IProps) {
  const inputRef = useRef(null);
  const [form] = Form.useForm();
  const [uploading, setUploading] = React.useState(false);
  const [fileList, setFileList] = React.useState([]);
  if (
    gallery?.token
    && !unitPrices.find((p) => p.value === gallery.token)
  ) {
    unitPrices.push({ value: gallery.token, text: <NumberFormat value={gallery.token} suffix=" tokens" /> });
    unitPrices.sort((a, b) => a.value - b.value);
  }
  const [tokens, setTokenPrice] = React.useState(unitPrices);
  const priceSelectOptions = (tokens || []).map((price) => ({
    label: price.text,
    value: price.value
  }));

  const dependencies: NamePath = ['isSale', 'token', 'isAuction', 'auctionEnd'];
  const formInput: FormItemProps[] = [
    {
      name: 'name',
      label: formatMessage('name'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errInputGalleryName')}!`
        }
      ],
      children: <Input placeholder={formatMessage('titleGallery')} />
    },
    {
      name: 'description',
      label: formatMessage('description'),
      children: <Input.TextArea placeholder={formatMessage('titleDescription')} />
    },
    {
      name: 'isSale',
      valuePropName: 'checked',
      children: (
        <Checkbox>
          <FormatTranslation id="common:isSaleGallery" />
          {' '}
          ?
        </Checkbox>
      )
    },
    {
      fieldKey: 'tokenPrice',
      label: formatMessage('token'),
      dependencies,
      children: () => (
        <Form.Item
          name="token"
          dependencies={dependencies}
          rules={[
            ({ getFieldValue }) => ({
              validator: (_, value) => new Promise((resolve, reject) => {
                const isValid = getFieldValue('isSale');
                if (!isValid || (isValid && parseInt(value, 10) > 0)) {
                  resolve(null);
                  return;
                }

                reject(new Error(`${formatMessage('errPriceMustIntegerNumber')}!`));
              })
            })
          ]}
        >
          <Select
            disabled={!form.getFieldValue('isSale')}
            placeholder={formatMessage('plsSelectToken')}
            onKeyDown={(e) => {
              if (e.keyCode === 13) {
                return e.preventDefault();
              }
              return {};
            }}
            options={priceSelectOptions}
            dropdownRender={(menu) => (
              <div>
                {menu}
                <Divider dashed />
                <Space>
                  <Input
                    placeholder={formatMessage('inputToken')}
                    type="number"
                    min={1}
                    ref={inputRef}
                  />
                  <Button onClick={() => {
                    let token = parseInt(inputRef.current.input.value, 10);
                    if (token < 1) token = 1;
                    if (tokens.find((t) => t.value === token)) return;
                    setTokenPrice(
                      [
                        ...tokens,
                        {
                          text: <NumberFormat value={token} suffix=" tokens" />,
                          value: token
                        }
                      ].sort((a, b) => a.value - b.value)
                    );
                  }}
                  >
                    Add
                  </Button>
                </Space>
              </div>
            )}
          />
        </Form.Item>
      )
    },
    {
      name: 'isAuction',
      valuePropName: 'checked',
      children: (
        <Checkbox>
          <FormatTranslation id="common:isForAuction" />
          {' '}
          ?
        </Checkbox>
      )
    },
    {
      fieldKey: 'auctionEnd',
      label: formatMessage('End time'),
      dependencies,
      children: () => (
        <Form.Item
          name="auctionEnd"
          dependencies={dependencies}
          label="End time"
          rules={[
            ({ getFieldValue }) => ({
              validator: (_, value) => new Promise((resolve, reject) => {
                const isValid = moment(getFieldValue('isAuction'));
                if (!isValid || (isValid && value)) {
                  resolve(null);
                  return;
                }

                reject(new Error(`${formatMessage('errorDateAuctionEnd')}!`));
              })
            })
          ]}
        >
          <DatePicker
            disabled={!form.getFieldValue('isAuction')}
            style={{ width: '100%' }}
            showTime={{ format: 'HH:mm' }}
            format="YY-MM-DD HH:mm"
            disabledDate={(current) => current && current < moment().startOf('day')}
          />
        </Form.Item>
      )
    },
    {
      fieldKey: 'minBidIncrement',
      label: formatMessage('minBidIncrement'),
      dependencies,
      children: () => (
        <Form.Item
          label="Min mid increment"
          initialValue={1}
          name="minBidIncrement"
          rules={[
            ({ getFieldValue }) => ({
              validator: (_, value) => new Promise((resolve, reject) => {
                const isValid = moment(getFieldValue('isAuction'));
                if (!isValid || (isValid && value)) {
                  resolve(null);
                  return;
                }

                reject(new Error(`${formatMessage('Minimum at least 1 token')}!`));
              })
            })
          ]}
        >
          <InputNumber
            disabled={!form.getFieldValue('isAuction')}
            style={{ width: '100%' }}
            min={1}
          />
        </Form.Item>
      )
    },
    {
      name: 'status',
      label: formatMessage('status'),
      children: (
        <Radio.Group>
          {PERFORMER_GALLERY_STATUS.map((status) => (
            <Radio value={status.key} key={status.key}>
              {status.name}
            </Radio>
          ))}
        </Radio.Group>
      )
    }
  ];

  const searchGalleryPhoto = async () => {
    try {
      if (gallery._id) {
        const resp = await photoService.searchAllPhoto({
          galleryId: gallery._id,
          performerId: performer._id,
          limit: 99999
        });

        if (resp.data.total > 0) {
          setFileList(
            resp.data?.data?.map((p) => ({
              ...p,
              uid: p._id,
              name: p.title,
              status: 'done',
              uploadStatus: p.status,
              url: p.photo.url
            }))
          );
        }
      }
    } catch (err) {
      const error = await Promise.resolve(err);
      message.error(getResponseError(error));
    }
  };

  const onUploading = () => {
    // console.log(file);
  };

  const handleUploadPhotos = async () => {
    if (!gallery && !gallery._id) return;
    if (!fileList || !fileList.length) {
      message.error(`${formatMessage('errSelectPhoto')}!`);
      return;
    }

    const data: IPerformerPhotoPayload = {
      galleryId: gallery._id,
      token: 0,
      performerId: performer._id,
      status: 'active'
    };

    const uploadFiles: IFile[] = [...fileList].filter(
      (f) => f.status === 'uploading' && f.originFileObj
    );
    if (!uploadFiles.length) {
      message.error(`${formatMessage('errSelectNewFile')}!`);
      return;
    }
    setUploading(true);

    /**
     * Upload photos
     */
    try {
      const resp = (await Promise.all(
        uploadFiles.map((file) => photoService.uploadImages(file.originFileObj, data, onUploading))
      )) as IResponse<IPhoto>[];

      const uploadedFiles = fileList.filter((f) => f.status === 'done');
      const uploadingFiles = fileList.filter((f) => f.status === 'uploading');

      setFileList([
        ...uploadedFiles,
        ...resp.map(
          ({ data: d }, index) => d._id && {
            ...uploadingFiles[index],
            ...d,
            uid: d._id,
            status: 'done',
            uploadStatus: d.status,
            name: d.title
          }
        )
      ]);
    } catch (err) {
      const error = await Promise.resolve(err);
      message.error(getResponseError(error));
    }
    setUploading(false);
  };

  // const handleBeforeUpload = () => false;
  const handleBeforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Only image files are allowed for upload!');
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const handleChange = async ({ fileList: fl }) => {
    const files = await Promise.all(
      fl
        .filter((file) => file.status !== 'done')
        .map((file) => getBase64(file.originFileObj, file, 'uploading'))
    );
    const uploadedFiles = fl.filter((file) => file.status === 'done');
    setFileList([
      ...uploadedFiles,
      ...files.map((file: FileList) => ({ ...file }))
    ]);
  };

  const onPreview = (f) => {
    const file = f;
    file.status = file.uploadStatus;
    Router.push(
      {
        pathname: '/account/performer/photos/update',
        query: { data: JSON.stringify(file) }
      },
      `/account/performer/photos/${file.uid}/update`
    );
  };

  const onRemove = async (file) => {
    try {
      setUploading(true);
      await photoService.remove(file.uid);
      message.success('Removed!');
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
      setTimeout(() => setFileList(fileList), 1000);
    } finally {
      setUploading(false);
    }
  };

  React.useEffect(() => {
    if (!uploading && fileList?.length) {
      const uploadingFiles = fileList.filter((f) => f.status === 'uploading');
      uploadingFiles.length > 0 && handleUploadPhotos();
    }
  }, [fileList, uploading]);

  React.useEffect(() => {
    searchGalleryPhoto();
  }, []);

  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={onFinish}
      name="galleryCreatingForm"
      className={style['gallery-creating-form']}
      initialValues={{
        ...initialValues,
        ...gallery,
        auctionEnd: gallery?.auctionEnd ? moment(gallery.auctionEnd) : moment().add(1, 'h')
      }}
      layout="vertical"
    >
      <Row>
        <Col sm={24} xs={24}>
          <FormInputItem fields={formInput} />
          {gallery._id && (
            <Upload
              accept="image/*"
              multiple
              showUploadList
              onPreview={onPreview}
              onRemove={onRemove}
              listType="picture-card"
              disabled={uploading}
              fileList={fileList}
              onChange={handleChange}
              beforeUpload={handleBeforeUpload}
            >
              <PlusOutlined />
              <div className={style['ant-upload-text']}><FormatTranslation id="common:upload" /></div>
            </Upload>
          )}
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>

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

export default FormGallery;
