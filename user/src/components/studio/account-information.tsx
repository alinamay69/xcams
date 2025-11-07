import './index.module.less';

import { UploadOutlined } from '@ant-design/icons';
import Countries from '@components/common/base/select/countries';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { TOKEN } from '@services/api-request';
import {
  Button, Col, Form, Input, Row, Upload
} from 'antd';
import cookie from 'js-cookie';
import React from 'react';
import { ICountry, IStudio } from 'src/interfaces';
import { studioService } from 'src/services';

interface IProps extends IStudio {
  countries: ICountry[];
  onFinish(data: any): Function;
  loading: boolean;
}

const formItemLayout = {
  labelCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 24
    }
  },
  wrapperCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 24
    }
  }
};

const tailFormItemLayout = {
  wrapperCol: {
    xs: {
      span: 24,
      offset: 0
    },
    sm: {
      span: 16,
      offset: 0
    }
  }
};

function StudioInformation({
  onFinish,
  loading,
  name,
  firstName,
  lastName,
  username,
  email,
  country,
  state,
  // minPayment,
  phone,
  address,
  city,
  zipcode,
  documentVerificationId,
  documentVerification,
  countries
}: IProps) {
  const [certificateId, setCertificateId] = React.useState(
    documentVerificationId
  );
  const [certificate, setCertificate] = React.useState([]);
  const [form] = Form.useForm();

  React.useEffect(() => {
    if (documentVerification) {
      setCertificate([
        {
          uid: documentVerification._id,
          name: documentVerification.name,
          status: 'done',
          url: documentVerification.url
        }
      ]);
    }
  }, []);

  const onCertificateChange = ({ file, fileList }) => {
    if (file.status === 'done' && file.response) {
      const { data } = file.response;
      setCertificateId(data.file._id);
      setCertificate([
        {
          uid: data.file._id,
          name: data.file.name,
          status: 'done',
          url: data.url
        }
      ]);
    } else {
      setCertificate(fileList);
    }
  };

  const submit = (values) => {
    onFinish({ ...values, documentVerificationId: certificateId });
  };
  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={submit}
      name="contactSettingForm"
      className="performerEditForm"
      initialValues={{
        firstName,
        lastName,
        name,
        username,
        email,
        country,
        city,
        state,
        phone,
        address,
        zipcode
      }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24}>
          <Form.Item
            name="firstName"
            label={formatMessage('firstName')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('alphanumeric')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputFirstName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('firstName')} />
          </Form.Item>
          <Form.Item
            name="lastName"
            label={formatMessage('lastName')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('alphanumeric')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputLastName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('lastName')} />
          </Form.Item>
          <Form.Item
            name="name"
            label={formatMessage('studioName')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('errFormatStudioName')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputStudioName')}!`
              },
              {
                required: true,
                message: `${formatMessage('errInputStudioName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('studioName')} />
          </Form.Item>
          <Form.Item
            name="username"
            label={formatMessage('username')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('errFormatUsername')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputUsername')}!`
              },
              {
                required: true,
                message: `${formatMessage('errInputUsername')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('username')} />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              {
                type: 'email',
                message: `${formatMessage('errEmailNotValid')}!`
              },
              {
                required: true,
                message: `${formatMessage('errPleaseInputEmail')}!`
              }
            ]}
          >
            <Input placeholder="email@example.com" />
          </Form.Item>
          <Form.Item>
            <Upload
              showUploadList={{
                showPreviewIcon: true,
                showRemoveIcon: false,
                showDownloadIcon: true
              }}
              name="documentVerification"
              headers={{
                Authorization: typeof window !== 'undefined' ? cookie.get(TOKEN) : ''
              }}
              fileList={certificate}
              listType="text"
              action={studioService.getDocumentsUploadUrl()}
              onChange={onCertificateChange}
            >
              <Button type="primary">
                <UploadOutlined />
                {' '}
                <FormatTranslation id="common:uploadCompanyRegistrationCertificate" />
              </Button>
            </Upload>
          </Form.Item>
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item
            name="country"
            label={formatMessage('country')}
            rules={[{ required: true, message: `${formatMessage('errInputYourCountry')}!` }]}
          >
            <Countries defaultValue={country} countries={countries} />
          </Form.Item>
          <Form.Item name="state" label={formatMessage('stateName')}>
            <Input placeholder={formatMessage('samplestate')} />
          </Form.Item>
          <Form.Item name="city" label={formatMessage('city')}>
            <Input placeholder={formatMessage('samplecity')} />
          </Form.Item>
          <Form.Item name="zipcode" label={formatMessage('zip')}>
            <Input placeholder="012345-678" />
          </Form.Item>
          <Form.Item name="address" label={formatMessage('address')}>
            <Input placeholder={formatMessage('address')} />
          </Form.Item>
          <Form.Item
            name="phone"
            label={formatMessage('mobilePhone')}
            rules={[
              {
                min: 8,
                max: 14,
                message: `8-14 ${formatMessage('digits')}`
              }
            ]}
          >
            <Input placeholder="+18000 0000" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Button
          type="primary"
          htmlType="submit"
          disabled={loading}
          loading={loading}
        >
          <FormatTranslation id="common:saveChanges" />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default StudioInformation;
