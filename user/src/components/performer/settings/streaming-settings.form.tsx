import {
  Button, Checkbox, Form
} from 'antd';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

interface IProps {
  performer: IPerformer;
  loading: boolean;
  onFinish: Function;
}

export const StreamingSettingsForm = ({
  performer,
  loading,
  onFinish
}: IProps) => {
  return (
    <Form
      {...formItemLayout}
      layout="vertical"
      onFinish={(data) => onFinish(data)}
      name="defaultPriceForm"
      className="performerEditForm"
      initialValues={{...performer}}
    >
      <Form.Item
        name="activateGiftGiving"
        valuePropName="checked"
      >
        <Checkbox disabled={loading}>Give gifts during the live session</Checkbox>
      </Form.Item>
      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          Save Change
        </Button>
      </Form.Item>
    </Form>
  );
}

export default StreamingSettingsForm;
