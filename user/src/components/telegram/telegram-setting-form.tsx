import TelegramLink from '@components/telegram/telegram-link';
import TelegramQR from '@components/telegram/telegram-qr-link';
import { tailFormItemLayout } from '@lib/layout';
import {
  Button,
  Divider,
  Form,
  Input
} from 'antd';
import { IPerformer } from 'src/interfaces';

interface IProps extends IPerformer {
  onFinish(data: any): Function;
  loading: boolean;
}

function TelegramSettingForm({
  onFinish,
  loading,
  telegramUsername
}: IProps) {
  const [form] = Form.useForm();
  return (
    <Form
      initialValues={{ telegramUsername }}
      onFinish={onFinish}
      form={form}
      {...tailFormItemLayout}
      style={{ margin: '10px' }}
    >
      <Form.Item
        label="Telegram Username"
        name="telegramUsername"
      >
        <Input placeholder="Please type telegram account" />
      </Form.Item>
      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          Save Change
        </Button>
      </Form.Item>
      <Divider />
      <Form.Item
        label="Invite link"
      >
        <TelegramLink username={telegramUsername} />
      </Form.Item>
      <Form.Item
        label="Invite code"
      >
        <TelegramQR username={telegramUsername} />
      </Form.Item>
    </Form>
  );
}

export default TelegramSettingForm;
