import { PlusOutlined } from '@ant-design/icons';
import { generateUuid } from '@lib/string';
import { isObjectId, PRIVILEGES } from '@lib/utils';
import { subAdminService } from '@services/sub-admin.service';
import {
  Button,
  Col,
  Form,
  message,
  Row,
  Select
} from 'antd';
import { useEffect } from 'react';

import s from './privileges-form.module.less';

type IProps = {
  onFinish: Function;
  updating: boolean;
  data: any;
}

function PrivilegesForm({ onFinish, updating, data }: IProps) {
  const [form] = Form.useForm();

  const addPrivileges = () => {
    const privileges = form.getFieldValue('privileges');
    const uid = generateUuid();

    form.setFieldsValue({
      privileges: [...privileges, {
        id: uid,
        privileges: ''
      }]
    });
  };

  const removePrivileges = async (item) => {
    const privileges = form.getFieldValue('privileges');
    if (isObjectId(item.id)) {
      try {
        await subAdminService.removePrivileges(item.id);
        message.success('remove success!');
      } catch (e) {
        const error = await e;
        message.error(error && (error.message || 'An error occurred, please try again!'));
      }
    }

    const items = privileges.filter((i) => i.id !== item.id);
    form.setFieldsValue({
      privileges: [...items]
    });
  };

  const fetchPrivileges = async () => {
    form.setFieldsValue({
      privileges: data.map((t) => ({ ...t, id: t._id }))
    });
  };

  useEffect(() => {
    fetchPrivileges();
  }, []);

  return (
    <Form
      form={form}
      initialValues={{
        privileges: []
      }}
      layout="vertical"
      className={s['privileges-form']}
    >
      <Form.Item shouldUpdate>
        {
          (formInstance) => {
            const privileges = formInstance.getFieldValue('privileges');
            return (privileges && privileges.length > 0) ? privileges.map((arrItem) => (
              <Row key={arrItem.id}>
                <Col md={16} sm={12} xs={12}>
                  <Select
                    value={arrItem.privilege}
                    onChange={(e) => form.setFieldsValue({
                      privileges: privileges.map((t) => {
                        if (t.id === arrItem.id) {
                          return {
                            ...t,
                            privileges: e
                          };
                        }
                        return t;
                      })
                    })}
                  >
                    <Select.Option key={PRIVILEGES.DASHBOARD} value={PRIVILEGES.DASHBOARD}>
                      Dashboard
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.POSTS} value={PRIVILEGES.POSTS}>
                      Static Pages
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.MENU} value={PRIVILEGES.MENU}>
                      FE Menu
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.BANNERS} value={PRIVILEGES.BANNERS}>
                      Banners
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.EMAIL_TEMPLATES} value={PRIVILEGES.EMAIL_TEMPLATES}>
                      Email templates
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.STUDIOS} value={PRIVILEGES.STUDIOS}>
                      Studios
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.USERS} value={PRIVILEGES.USERS}>
                      Users
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.PERFORMERS} value={PRIVILEGES.PERFORMERS}>
                      Performers
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.CATEGORIES} value={PRIVILEGES.CATEGORIES}>
                      Categories
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.STREAM_CATEGORIES} value={PRIVILEGES.STREAM_CATEGORIES}>
                      Stream Categories
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.REPORT_CONTENT} value={PRIVILEGES.REPORT_CONTENT}>
                      Report Content
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.SUB_ADMINS} value={PRIVILEGES.SUB_ADMINS}>
                      Sub Admins
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.PHOTOS} value={PRIVILEGES.PHOTOS}>
                      Photos
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.GALLERIES} value={PRIVILEGES.GALLERIES}>
                      Galleries
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.PRODUCTS} value={PRIVILEGES.PRODUCTS}>
                      Profucts
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.VIDEOS} value={PRIVILEGES.VIDEOS}>
                      Videos
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.TOKEN_PACKAGES} value={PRIVILEGES.TOKEN_PACKAGES}>
                      Token Packages
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.I18N} value={PRIVILEGES.I18N}>
                      I18N
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.EARNINGS} value={PRIVILEGES.EARNINGS}>
                      Earnings log
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.PAYMENTS} value={PRIVILEGES.PAYMENTS}>
                      Payments
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.ORDER} value={PRIVILEGES.ORDER}>
                      Order history
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.PAYOUT_REQUESTS} value={PRIVILEGES.PAYOUT_REQUESTS}>
                      Payout requests
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.REELS} value={PRIVILEGES.REELS}>
                      Reels
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.SNAPCHAT_SUBSCRIPTION} value={PRIVILEGES.SNAPCHAT_SUBSCRIPTION}>
                      Snapchat Subscription
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.SUBSCRIPTION} value={PRIVILEGES.SUBSCRIPTION}>
                      Subscription
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.SETTINGS} value={PRIVILEGES.SETTINGS}>
                      Settings
                    </Select.Option>
                    <Select.Option key={PRIVILEGES.ACCOUNT_SETTINGS} value={PRIVILEGES.ACCOUNT_SETTINGS}>
                      Account Settings
                    </Select.Option>
                  </Select>
                </Col>
                <Col md={4} sm={4} xs={4} style={{ textAlign: 'center' }}>
                  <Button
                    onClick={() => removePrivileges(arrItem)}
                  >
                    Delete
                  </Button>
                </Col>
                <Col md={4} sm={8} xs={8} style={{ textAlign: 'center' }}>
                  <Button
                    disabled={updating}
                    onClick={() => onFinish(arrItem.privileges)}
                  >
                    Save
                  </Button>
                </Col>
              </Row>
            )) : <p>Please add privileges</p>;
          }
        }
      </Form.Item>
      <Form.Item name="privileges" hidden />
      <Form.Item>
        <Button
          onClick={addPrivileges}
        >
          Add privileges
          <PlusOutlined />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default PrivilegesForm;
