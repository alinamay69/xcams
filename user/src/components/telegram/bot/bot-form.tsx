import {
  Button, Form, Input
} from 'antd';
import React, { useEffect } from 'react';
import { IBot } from 'src/interfaces';

interface IProps {
  bot: IBot;
  onFinish(data: any): Function;
  loading: boolean;
}

function BotForm({ bot, onFinish, loading }: IProps) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (!bot) {
      form.setFieldsValue({
        username: '',
        token: ''
      });
    }
    form.setFieldsValue(bot);
  }, [bot]);
  return (
    <Form
      onFinish={onFinish}
      form={form}
      layout="vertical"
      initialValues={
        bot
          ? {
            username: bot.username,
            token: bot.token
          } : {}
      }
    >
      <Form.Item
        label="Bot Name"
        name="username"
        rules={[{ required: true, message: 'Please input your name!' }]}
      >
        <Input placeholder="Your channel name" />
      </Form.Item>

      <Form.Item
        label="Bot token"
        name="token"
        rules={[{ required: true, message: 'Please input your chat ID!' }]}
      >
        <Input placeholder="Your chat ID" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}

export default BotForm;
