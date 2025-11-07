import { UploadOutlined } from '@ant-design/icons';
import FormInputItem from '@components/common/base/input-item-list';
import NumberFormat from '@components/common/layout/numberformat';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Upload
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import moment from 'moment';
import Router from 'next/router';
import React, { useRef } from 'react';
import { IProduct, IVideo } from 'src/interfaces';
import { tailFormItemLayout, unitPrices } from 'src/lib';

import style from './video-form.module.less';

interface IProps {
  video?: IVideo;
  onFinish(data: any): Function;
  loading: boolean;
  products?: IProduct[];
}

const imageStyle: React.CSSProperties = {
  height: 225,
  width: 225,
  objectFit: 'cover',
  marginTop: 10
};

const defaultValue: IVideo = {
  description: '',
  isSaleVideo: false,
  isBought: false,
  isAddProductLink: false,
  isAuction: false,
  auctionEnd: null
};

const { Option } = Select;

const PERFORMER_VIDEO_STATUS = [
  { key: 'draft', name: formatMessage('draft') },
  { key: 'active', name: formatMessage('active') },
  { key: 'inactive', name: formatMessage('inactive') }
];

const leftInputFrom: FormItemProps[] = [
  {
    name: 'title',
    label: formatMessage('title'),
    rules: [
      {
        required: true,
        message: `${formatMessage('errInputVideoTitle')}!`
      }
    ],
    children: <Input placeholder={formatMessage('enterVideoTitle')} />
  },
  {
    name: 'description',
    label: formatMessage('description'),
    children: <Input.TextArea placeholder={formatMessage('enterVideoDescription')} />
  }
];

function VideoForm({
  onFinish,
  loading,
  video = {},
  products = []
}: IProps) {
  const inputRef = useRef(null);
  const [form] = Form.useForm();
  if (video?.token && !unitPrices.find((p) => p.value === video.token)) {
    unitPrices.push({ value: video.token, text: <NumberFormat value={video.token} suffix=" tokens" /> });
    unitPrices.sort((a, b) => a.value - b.value);
  }
  const [tokens, setTokenPrice] = React.useState(unitPrices);
  const [isSaleVideo, setIsSaleVideo] = React.useState(video.isSaleVideo);
  const [isAddProductLink, setIsAddProductLink] = React.useState(video.isAddProductLink);
  const [isAuction, setIsAuction] = React.useState(video.isAuction);
  const [thumbnailFile, setThumbnail] = React.useState(video.thumbnail || '');
  const priceSelectOptions = tokens.map((price) => ({
    label: price.text,
    value: price.value
  }));
  const rightInputFrom: FormItemProps[] = [
    {
      name: 'token',
      label: formatMessage('token'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errInputVideoToken')}!`
        },
        {
          validator: (_, value) => new Promise((resolve, reject) => {
            if (parseInt(value, 10) > 0) {
              resolve(null);
            } else {
              reject(new Error(`${formatMessage('errPriceMustIntegerNumber')}!`));
            }
          })
        }
      ],
      children: (
        <Select
          placeholder={formatMessage('plsSelectToken')}
          onKeyDown={(e) => {
            if (e.keyCode === 13) {
              return e.preventDefault();
            }
            return {};
          }}
          options={priceSelectOptions}
          dropdownRender={(menu) => (
            <>
              {menu}
              <Divider dashed />
              <Input
                placeholder={formatMessage('inputToken')}
                type="number"
                min={1}
                ref={inputRef}
                onPressEnter={() => {
                  let token = parseInt(inputRef.current.input.value, 10);
                  if (token < 1) token = 1;
                  setTimeout(() => {
                    form.setFieldsValue({ token });
                  }, 100);

                  if (tokens.find((t) => t.value === token)) return;

                  setTokenPrice(
                    [
                      ...tokens,
                      {
                        text: `${token} tokens`,
                        value: token
                      }
                    ].sort((a, b) => a.value - b.value)
                  );
                }}
              />
            </>
          )}
        />
      )
    },
    {
      name: 'status',
      label: formatMessage('status'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errInputVideoStatus')}!`
        }
      ],
      children: (
        <Select placeholder={formatMessage('selectVideoStatus')}>
          {PERFORMER_VIDEO_STATUS.map((status) => (
            <Option key={status.key} value={status.key}>
              {status.name}
            </Option>
          ))}
        </Select>
      )
    }
  ];
  const inputProductLinkFrom: FormItemProps[] = [
    {
      name: 'productId',
      label: 'Product Link to',
      rules: [
        {
          required: true,
          message: 'Please input video product link!'
        }
      ],
      children: (
        <Select placeholder="Select Product will link in video">
          {products && products.map((p) => (
            <Option key={p._id} value={p._id}>
              {p.name}
            </Option>
          ))}
        </Select>
      )
    }
  ];
  const [videoFIle, setVideoFile] = React.useState([]);
  const [trailerFile, setTrailerFile] = React.useState([]);
  const onVideoFileChange = ({ file }) => {
    setVideoFile([{ ...file, status: 'success', percent: 100 }]);
  };
  const onVideoTrailerChange = ({ file }) => {
    setTrailerFile([{ ...file, status: 'success', percent: 100 }]);
  };
  const onThumbnailChange = (info) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setThumbnail(e.target.result as string);
    };
    reader.readAsDataURL(info.fileList[0].originFileObj);
  };

  return (
    <Form
      // {...formItemLayout}
      form={form}
      onFinish={onFinish}
      className={style['video-form']}
      initialValues={{
        ...defaultValue,
        ...video,
        auctionEnd: video?.auctionEnd ? moment(video?.auctionEnd) : moment().add(1, 'h')
      }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24}>
          <FormInputItem fields={leftInputFrom} />

          <Form.Item
            name="video"
            label={formatMessage('video')}
            rules={[{ required: true, message: formatMessage('fileIsRequired') }]}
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
              <Button block>
                <UploadOutlined />
                {' '}
                <FormatTranslation id="common:uploadFile" />
              </Button>
            </Upload>
          </Form.Item>
          {video?.video?.url && (
            <Form.Item>
              <video src={video.video.url} style={imageStyle} controls />
            </Form.Item>
          )}
          <Form.Item name="trailer" label={formatMessage('trailer')}>
            <Upload
              showUploadList={{
                showRemoveIcon: false,
                showPreviewIcon: true,
                showDownloadIcon: false
              }}
              listType="picture"
              fileList={trailerFile}
              accept="video/*,.mkv"
              customRequest={() => true}
              onChange={onVideoTrailerChange}
            >
              <Button block>
                <UploadOutlined />
                {' '}
                <FormatTranslation id="common:uploadFile" />
              </Button>
            </Upload>
          </Form.Item>
          {video?.trailer?.url && (
            <Form.Item>
              <video src={video.trailer.url} style={imageStyle} controls />
            </Form.Item>
          )}
          <Form.Item name="thumbnail" label={formatMessage('thumbnail')}>
            <Upload
              showUploadList={false}
              accept="image/*"
              customRequest={() => true}
              onChange={onThumbnailChange}
            >
              <Button block>
                <UploadOutlined />
                {' '}
                <FormatTranslation id="common:uploadFile" />
              </Button>
              <div>
                {thumbnailFile && (
                  <img src={thumbnailFile} style={imageStyle} alt="" />
                )}
              </div>
            </Upload>
          </Form.Item>
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item {...rightInputFrom[1]} />
          <Form.Item name="isSaleVideo" required>
            <Checkbox
              checked={isSaleVideo}
              onChange={() => [
                setIsSaleVideo(!isSaleVideo),
                form.setFieldsValue({ isSaleVideo: !isSaleVideo })
              ]}
            >
              <FormatTranslation id="common:isForSale" />
              {' '}
              ?
            </Checkbox>
          </Form.Item>
          {isSaleVideo && <Form.Item {...rightInputFrom[0]} />}
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item name="isAddProductLink" required>
            <Checkbox
              checked={isAddProductLink}
              onChange={() => [
                setIsAddProductLink(!isAddProductLink),
                form.setFieldsValue({ isAddProductLink: !isAddProductLink })
              ]}
            >
              Add product link in video?
            </Checkbox>
          </Form.Item>
          {isAddProductLink && <Form.Item {...inputProductLinkFrom[0]} />}
          <Form.Item name="isAuction">
            <Checkbox
              checked={isAuction}
              onChange={() => [setIsAuction(!isAuction), form.setFieldsValue({ isAuction: !isAuction })]}
            >
              <FormatTranslation id="common:isForAuction" />
              {' '}
              ?
            </Checkbox>
          </Form.Item>
          {isAuction && (
          <>
            <Form.Item
              name="auctionEnd"
              label="End Time"
              rules={[
                {
                  required: true,
                  message: `${formatMessage('errorDateAuctionEnd')}!`
                }
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                showTime={{ format: 'HH:mm' }}
                format="YY-MM-DD HH:mm"
                disabledDate={(current) => current && current < moment().startOf('day')}
              />
            </Form.Item>
            <Form.Item initialValue={1} name="minBidIncrement" label="Minimum bid increment">
              <InputNumber style={{ width: '100%' }} min={1} />
            </Form.Item>
          </>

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

export default VideoForm;
