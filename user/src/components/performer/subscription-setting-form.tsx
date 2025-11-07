import {
  Button,
  Form, InputNumber
} from 'antd';
import { IPerformer } from 'src/interfaces';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

type IProps = {
  onFinish: (v: any) => void;
  performer: IPerformer;
  updating?: boolean;
}

export function PerformerSubscriptionForm({
  onFinish,
  performer,
  updating = false
}: IProps) {
  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={onFinish}
      initialValues={performer}
      labelAlign="left"
      className="account-form"
    >
      <Form.Item
        name="monthlyPrice"
        label="Monthly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter monthly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item>
      <Form.Item
        name="yearlyPrice"
        label="Yearly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter yearly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item>
      {/* <Form.Item
        name="platinumMonthlyPrice"
        label="Platinum Monthly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter platinum monthly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item>
      <Form.Item
        name="platinumYearlyPrice"
        label="Platinum Yearly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter platinum yearly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item>
      <Form.Item
        name="diamondMonthlyPrice"
        label="Diamond Monthly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter diamond monthly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item>
      <Form.Item
        name="diamondYearlyPrice"
        label="Diamond Yearly Subscription Price in $"
        rules={[{ required: true, message: 'Please enter diamond yearly subscription price' }]}
      >
        <InputNumber min={1} style={{ width: '30%' }} />
      </Form.Item> */}
      <Form.Item className="text-center">
        <Button
          className="primary"
          type="primary"
          htmlType="submit"
          loading={updating}
          disabled={updating}
        >
          Save Changes
        </Button>
      </Form.Item>
    </Form>
  );
}

export default PerformerSubscriptionForm;
