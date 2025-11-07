import {
  Button, Form, Input, InputNumber
} from 'antd';
import { useForm } from 'antd/lib/form/Form';
import { ICustomVideoRequest } from 'src/interfaces';

const formItemLayout = {
  labelCol: {
    xs: {
      span: 2
    },
    sm: {
      span: 2
    }
  },
  wrapperCol: {
    xs: {
      span: 22
    },
    sm: {
      span: 22
    }
  }
};

const tailFormItemLayout = {
  wrapperCol: {
    xs: {
      span: 24,
      offset: 4
    },
    sm: {
      span: 16,
      offset: 4
    }
  }
};

interface IProps {
  onFinish: Function;
  customVideoRequest?: ICustomVideoRequest;
  submitting: boolean;
}

export default function CustomVideoRequestForm({ onFinish, customVideoRequest = null, submitting }: IProps) {
  const [form] = useForm();
  return (
    <Form
      {...formItemLayout}
      onFinish={onFinish.bind(this)}
      form={form}
      initialValues={
        customVideoRequest ? {
          title: customVideoRequest.title,
          description: customVideoRequest.description,
          price: customVideoRequest.price
        } : null
      }
    >
      <Form.Item
        name="title"
        label="Title"
      >
        <Input placeholder="title" />
      </Form.Item>
      <Form.Item
        name="description"
        label="Description"
      >
        <Input placeholder="description" />
      </Form.Item>
      <Form.Item
        name="price"
        label="Price"
      >
        <InputNumber min={1} />
      </Form.Item>
      <Form.Item {...tailFormItemLayout}>
        <Button
          type="primary"
          htmlType="submit"
          loading={submitting}
          disabled={submitting}
          className="btn-submit"
        >
          Create new request
        </Button>
      </Form.Item>
    </Form>
  );
}
