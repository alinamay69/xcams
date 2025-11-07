/* eslint-disable prefer-regex-literals */
/* eslint-disable no-promise-executor-return */
/* eslint-disable no-return-assign */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { UploadOutlined } from '@ant-design/icons';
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
  Radio,
  Row,
  Select,
  Space,
  Upload
} from 'antd';
import moment from 'moment';
import Router from 'next/router';
import React from 'react';
import { IProduct } from 'src/interfaces';
import { tailFormItemLayout, unitPrices } from 'src/lib';

import style from './products-form.module.less';

const fileStyle: React.CSSProperties = {
  height: 'auto',
  width: 225,
  objectFit: 'cover',
  marginTop: 10
};

const renderDigitalFile = (
  digitalFile: string,
  metadata: { type?: string; name?: string }
) => {
  const { type, name } = metadata;
  if (type.match('image/*')) {
    return <img src={digitalFile} style={fileStyle} alt="" />;
  }
  if (type.match('video/*')) {
    return <video src={digitalFile} style={fileStyle} controls />;
  }
  if (type.match('audio/*')) {
    return <audio src={digitalFile} controls />;
  }
  return (
    <Button type="link" style={{ padding: 0 }}>
      {name}
    </Button>
  );
};

interface IProps {
  product: IProduct;
  onFinish(data: any): Function;
  loading: boolean;
}

const initialValues: Partial<IProduct> = {
  description: '',
  publish: false,
  type: 'digital',
  isAuction: false
};

const radioStyle = {
  display: 'block',
  height: '30px',
  lineHeight: '30px'
};

function ProductForm({ onFinish, loading, product }: IProps) {
  let inputRef;
  const [form] = Form.useForm();
  const [image, setImage] = React.useState(product ? product.image : '');
  const [digitalFileMetaData, setDigitalFileMetaData] = React.useState([]);
  const [productType, setProductType] = React.useState(
    product?.type || 'digital'
  );
  const [isAuction, setIsAuction] = React.useState(product.isAuction);

  const onImageFileChange = ({ fileList }) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result as string);
    };
    reader.readAsDataURL(fileList[0].originFileObj);
  };
  const onDigitalFileChange = ({ file }) => {
    setDigitalFileMetaData([{ ...file, status: 'success', percent: 100 }]);
  };

  if (product?.token && !unitPrices.find((p) => p.value === product.token)) {
    unitPrices.push({
      value: product.token,
      text: <NumberFormat value={product.token} suffix=" tokens" />
    });
    unitPrices.sort((a, b) => a.value - b.value);
  }
  const [tokens, setTokenPrice] = React.useState(unitPrices);
  const priceSelectOptions = tokens.map((price) => ({
    label: price.text,
    value: price.value
  }));

  return (
    <Form
      form={form}
      onFinish={onFinish}
      name="productsForm"
      className={style['product-form']}
      initialValues={{
        ...initialValues,
        ...product,
        auctionEnd: product?.auctionEnd ? moment(product?.auctionEnd) : moment().add(1, 'h')
      }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24}>
          <Form.Item
            name="name"
            label={formatMessage('name')}
            rules={[
              {
                required: true,
                message: `${formatMessage('errInputProductName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('enterProductName')} />
          </Form.Item>
          <Form.Item
            name="description"
            label={formatMessage('description')}
          >
            <Input.TextArea placeholder={formatMessage('enterProductDes')} />
          </Form.Item>
          <Form.Item
            name="publish"
            label={formatMessage('publish')}
            rules={[
              {
                required: true,
                message: `${formatMessage('errInputProductName')}!`
              }
            ]}
          >
            <Radio.Group>
              <Radio style={radioStyle} value key="publish">
                <FormatTranslation id="common:yes" />
              </Radio>
              <Radio style={radioStyle} value={false} key="unpublish">
                <FormatTranslation id="common:no" />
              </Radio>
            </Radio.Group>
          </Form.Item>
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
                  value={product?.auctionEnd ? moment(product?.auctionEnd) : moment().add(1, 'h')}
                  disabledDate={(current) => current && current < moment().startOf('day')}
                />
              </Form.Item>
              <Form.Item initialValue={1} name="minBidIncrement" label="Minimum bid increment">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </>
          )}
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item
            name="token"
            label="Token"
            rules={[
              {
                required: true,
                message: `${formatMessage('errInputProductToken')}!`
              },
              {
                validator: (_, value) => new Promise((resolve, reject) => {
                  if (parseInt(value, 10) > 0) return resolve(null);
                  return reject(new Error(`${formatMessage('errPriceMustIntegerNumber')}!`));
                })
              }
            ]}
          >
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
                    ref={(ref) => (inputRef = ref)}
                    onPressEnter={() => {
                      let token = parseInt(inputRef.input.value, 10);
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
          </Form.Item>
          <Form.Item
            name="type"
            label={formatMessage('type')}
            rules={[
              {
                required: true
              }
            ]}
          >

            <Radio.Group onChange={(e) => setProductType(e.target.value)}>
              <Radio style={radioStyle} value="digital" key="digital">
                <FormatTranslation id="common:typeProDigital" />
              </Radio>
              <Radio style={radioStyle} value="physical" key="physical">
                <FormatTranslation id="common:typeProPhysical" />
              </Radio>
            </Radio.Group>
          </Form.Item>
          {productType === 'physical' && (
          <Form.Item
            name="stock"
            label={formatMessage('stock')}
            rules={[
              {
                required: true,
                message: `${formatMessage('errInputProductInstock')}!`
              },
              {
                pattern: new RegExp(/^[1-9]\d*$/gm),
                message: `${formatMessage('errStockMustIntegerNumber')}!`
              }
            ]}
          >
            <Input type="number" placeholder={formatMessage('enterProductStock')} />
          </Form.Item>
          )}
          <Form.Item name="image" label="Image File">
            <Upload
              showUploadList={false}
              accept="image/*"
              customRequest={() => true}
              onChange={onImageFileChange}
            >
              <Button type="primary">
                <UploadOutlined />
                {' '}
                <FormatTranslation id="common:uploadFile" />
              </Button>
              <div>{image && <img src={image} style={fileStyle} alt="" />}</div>
            </Upload>
          </Form.Item>
          {productType === 'digital' && (
            <>
              <Form.Item name="digitalFile" label={formatMessage('digitalFile')}>
                <Upload
                  showUploadList={{
                    showRemoveIcon: false,
                    showPreviewIcon: true,
                    showDownloadIcon: false
                  }}
                  listType="picture"
                  fileList={digitalFileMetaData}
                  customRequest={() => true}
                  onChange={onDigitalFileChange}
                >
                  <Button type="primary">
                    <UploadOutlined />
                    {' '}
                    <FormatTranslation id="common:uploadFile" />
                  </Button>
                </Upload>
              </Form.Item>
              <Form.Item>
                <div>
                  {!digitalFileMetaData.length && product?.digitalFile && (
                    <a className={style['upload-item-name']} href={product.digitalFile} download target="_blank" rel="noreferrer" aria-hidden>
                      <FormatTranslation id="common:linkToDigitalProduct" />
                    </a>
                  )}
                </div>
              </Form.Item>
            </>
          )}
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Space>
          <Button
            type="primary"
            onClick={() => Router.push('/account/performer/products')}
          >
            <FormatTranslation id="common:back" />
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            disabled={loading}
            loading={loading}
          >
            <FormatTranslation id="common:saveChanges" />
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

ProductForm.authenticate = true;
ProductForm.layout = 'primary';

export default ProductForm;
