import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Form, Input } from 'antd';
import React from 'react';

export function UpdatePaswordForm({ onFinish, updating = false }: any) {
  return (
    <Form name="nest-messages" onFinish={onFinish.bind(this)}>
      <Form.Item
        name="password"
        label={formatMessage('password')}
        rules={[{ required: true, message: `${formatMessage('errPleaseInputPass')}!`, min: 6 }]}
      >
        <Input.Password placeholder={formatMessage('enterPassAtLeast6Char')} />
      </Form.Item>
      <Form.Item wrapperCol={{ offset: 4 }}>
        <Button type="primary" htmlType="submit" disabled={updating} loading={updating}>
          <FormatTranslation id="common:update" />
        </Button>
      </Form.Item>
    </Form>
  );
}
