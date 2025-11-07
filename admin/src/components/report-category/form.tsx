import {
  Button, Form, Input
} from 'antd';
import { IReportCategory } from 'src/interfaces';

type IProps = {
  reportCategory?: IReportCategory;
  onFinish: Function;
  submiting: boolean;
}

export function FormReportCategory({ reportCategory = {} as IReportCategory, onFinish, submiting }: IProps) {
  return (
    <Form
      onFinish={onFinish.bind(this)}
      initialValues={
        reportCategory || ({
          title: '',
          slug: '',
          description: ''
        })
      }
      labelCol={{ span: 24 }}
      wrapperCol={{ span: 24 }}
    >
      <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Please enter report category title!' }]}>
        <Input />
      </Form.Item>
      <Form.Item label="Slug" name="slug" rules={[{ required: true, message: 'Please enter report category slug!' }]}>
        <Input />
      </Form.Item>
      <Form.Item name="description" label="Description">
        <Input.TextArea rows={3} style={{ wordBreak: 'break-word' }} />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" disabled={submiting} loading={submiting}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}

export default FormReportCategory;
