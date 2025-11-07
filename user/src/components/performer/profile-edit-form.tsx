import { OptionProfile } from '@components/common/base/select/profile';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, DatePicker,
  Form, Input, message, Select
} from 'antd';
import moment from 'moment';
import React from 'react';
import { ICountry, IPerformer, IPerformerCategogies } from 'src/interfaces';
import {
  // formatDataHeight,
  formatDataWeight
} from 'src/lib/utils';

import style from './profile-edit-form.module.less';

const { TextArea } = Input;

// const hairDataSource: { label: string; value: any }[] = [
//   { label: formatMessage('colorBrown'), value: 'brown' },
//   { label: formatMessage('colorBlonde'), value: 'blonde' },
//   { label: formatMessage('colorBlack'), value: 'black' },
//   { label: formatMessage('colorRed'), value: 'red' },
//   { label: formatMessage('unknown'), value: 'unknown' }
// ];

// const pubicHairDataSource: { label: string; value: any }[] = [
//   { label: formatMessage('typeTrimmed'), value: 'trimmed' },
//   { label: formatMessage('typeShaved'), value: 'shaved' },
//   { label: formatMessage('typeHairy'), value: 'hairy' },
//   { label: formatMessage('unknown'), value: 'unknown' }
// ];

// const bustDataSource: { label: string; value: any }[] = [
//   { label: formatMessage('sizeLarge'), value: 'large' },
//   { label: formatMessage('sizeMedium'), value: 'medium' },
//   { label: formatMessage('sizeSmall'), value: 'small' },
//   { label: formatMessage('unknown'), value: 'unknown' }
// ];

const weightDataSource: { label: string; value: any }[] = formatDataWeight();
// const heightDatasource: { label: string; value: any }[] = formatDataHeight();

interface IProps extends IPerformer {
  countries?: ICountry[];
  categoriesData?: IPerformerCategogies[];
  onFinish(data: any): Function;
  loading?: boolean;
}

const formItemLayout = {
  labelCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 4
    }
  },
  wrapperCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 16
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

function UserProfile({
  onFinish,
  firstName,
  lastName,
  countries = [],
  country,
  city,
  loading = false,
  address,
  state,
  aboutMe,
  dateOfBirth,
  gender,
  // sexualReference,
  // ethnicity,
  // eyes,
  // hair,
  // height,
  // weight,
  categoryIds,
  tags,
  pubicHair,
  bust,
  categoriesData = [],
  socials,
  zipcode
}: IProps) {
  const [form] = Form.useForm();
  const [facebook, setFb] = React.useState(socials?.facebook || '');
  const [twitter, setTw] = React.useState(socials?.twitter || '');
  const [instagram, setIta] = React.useState(socials?.instagram || '');
  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={(values) => {
        const data = {
          ...values,
          ...{ socials: { facebook, twitter, instagram } }
        };
        onFinish(data);
      }}
      name="contactSettingForm"
      className={style.performerEditForm}
      initialValues={{
        firstName,
        lastName,
        city,
        address,
        state,
        aboutMe,
        country,
        dateOfBirth: dateOfBirth && moment(dateOfBirth),
        gender,
        // sexualReference,
        // ethnicity,
        // eyes,
        // hair,
        // height,
        // weight,
        categoryIds,
        pubicHair,
        bust,
        tags,
        socials,
        zipcode
      }}
      layout="horizontal"
    >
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
          },
          {
            required: true,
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
          },
          {
            required: true,
            message: `${formatMessage('errInputLastName')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('lastName')} />
      </Form.Item>
      <Form.Item name="aboutMe" label={formatMessage('aboutMe')}>
        <TextArea rows={2} placeholder={formatMessage('tellYourFansSomethingAboutYou')} />
      </Form.Item>
      <Form.Item name="gender" label={formatMessage('gender')}>
        <Select>
          <Select.Option value="male" key="male">
            <FormatTranslation id="common:male" />
          </Select.Option>
          <Select.Option value="female" key="female">
            <FormatTranslation id="common:female" />
          </Select.Option>
          {/* <Select.Option value="transgender" key="transgender">
            <FormatTranslation id="common:transgender" />
          </Select.Option> */}
        </Select>
      </Form.Item>
      {/* <Form.Item name="sexualReference" label={formatMessage('sexualPreference')}>
        <Input placeholder={formatMessage('sexualPreference')} />
      </Form.Item> */}
      <Form.Item
        name="dateOfBirth"
        label={formatMessage('dateOfBirth')}
        rules={[
          {
            required: true,
            message: `${formatMessage('errInputBirth')}!`
          },
          {
            validator: (rule, value) => {
              if (!value) return Promise.resolve();
              const years = moment().diff(value, 'years');
              if (years >= 18) {
                return Promise.resolve();
              }
              message.error(formatMessage('err18'));
              return null;
            }
          }
        ]}
      >
        <DatePicker
          style={{ width: '100%' }}
          disabledDate={(currentDate) => currentDate && currentDate > moment().subtract(18, 'year').endOf('day')}
        />
      </Form.Item>
      {/* <Form.Item name="ethnicity" label={formatMessage('ethnicity')}>
        <Select>
          <Select.Option value="White" key="white">
            <FormatTranslation id="common:ethnicityWhite" />
          </Select.Option>
          <Select.Option value="Asian" key="asian">
            <FormatTranslation id="common:ethnicityAsian" />
          </Select.Option>
          <Select.Option value="Black" key="black">
            <FormatTranslation id="common:ethnicityBlack" />
          </Select.Option>
          <Select.Option value="India" key="india">
            <FormatTranslation id="common:ethnicityIndia" />
          </Select.Option>
          <Select.Option value="Latin" key="latin">
            <FormatTranslation id="common:ethnicityLatin" />
          </Select.Option>
          <Select.Option value="Unknown" key="unknown">
            <FormatTranslation id="common:unknown" />
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item name="eyes" label={formatMessage('eyes')}>
        <Select>
          <Select.Option value="Blue" key="blue">
            <FormatTranslation id="common:colorBlue" />
          </Select.Option>
          <Select.Option value="Brown" key="brown">
            <FormatTranslation id="common:colorBrown" />
          </Select.Option>
          <Select.Option value="Green" key="green">
            <FormatTranslation id="common:colorGreen" />
          </Select.Option>
          <Select.Option value="Unknown" key="unknown">
            <FormatTranslation id="common:unknown" />
          </Select.Option>
        </Select>
      </Form.Item>
      <OptionProfile label={formatMessage('hair')} dataSource={hairDataSource} name="hair" /> */}
      <OptionProfile
        label={formatMessage('weight')}
        dataSource={weightDataSource}
        name="weight"
      />
      {/* <OptionProfile
        label={formatMessage('height')}
        dataSource={heightDatasource}
        name="height"
      />
      <OptionProfile
        label={formatMessage('pubicHair')}
        dataSource={pubicHairDataSource}
        name="pubicHair"
      />
      <OptionProfile label={formatMessage('bust')} dataSource={bustDataSource} name="bust" /> */}
      <Form.Item name="categoryIds" label={formatMessage('categories')}>
        <Select mode="multiple">
          {categoriesData.map((c) => (
            <Select.Option value={c._id} key={c._id}>
              {c.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item name="tags" label={formatMessage('tags')}>
        <Select mode="tags" />
      </Form.Item>
      <Form.Item
        name="country"
        label={formatMessage('country')}
        rules={[{ required: true, message: `${formatMessage('errInputYourCountry')}!` }]}
      >
        <Select showSearch>
          {countries?.map((c) => (
            <Select.Option value={c.name} key={c.code}>
              {c.name}
            </Select.Option>
          ))}
        </Select>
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
      <Form.Item label="Facebook">
        <Input
          placeholder="https://www.facebook.com"
          value={facebook}
          onChange={(e) => setFb(e.target.value)}
        />
      </Form.Item>
      <Form.Item label="Twitter">
        <Input
          placeholder="https://www.twitter.com"
          value={twitter}
          onChange={(e) => setTw(e.target.value)}
        />
      </Form.Item>
      <Form.Item label="Instagram">
        <Input
          placeholder="https://www.instagram.com"
          value={instagram}
          onChange={(e) => setIta(e.target.value)}
        />
      </Form.Item>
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

export default UserProfile;
