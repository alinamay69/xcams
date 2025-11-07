import { HomeOutlined } from '@ant-design/icons';
import withPrivileges from '@components/auth/privileges';
import Page from '@components/common/layout/page';
import { PRIVILEGES } from '@lib/utils';
import { categoryService } from '@services/category-service';
import {
  Breadcrumb, Button, Form, Input, InputNumber, message
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import Router from 'next/router';
import { Fragment, PureComponent } from 'react';

interface IFormValue {
  name: string;
  slug: string;
  ordering: number;
  description: string;
}

class CategoryCreate extends PureComponent<any> {
  state = {
    submitting: false
  };

  async submit(data: any) {
    try {
      this.setState({ submitting: true });
      await categoryService.create(data);
      message.success('Created successfully');
      setTimeout(() => {
        Router.back();
      }, 500);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    } finally {
      this.setState({ submitting: false });
    }
  }

  render() {
    return (
      <>
        <Head>
          <title>Create new category</title>
        </Head>
        <div style={{ marginBottom: '16px' }}>
          <Breadcrumb>
            <Breadcrumb.Item href="/">
              <HomeOutlined />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Link href="/performer/category" as="/performer/category">
                <a>Categories</a>
              </Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>Create new category</Breadcrumb.Item>
          </Breadcrumb>
        </div>

        <Page>
          <Form
            onFinish={this.submit.bind(this)}
            initialValues={
              {
                name: '',
                slug: '',
                ordering: 0,
                description: ''
              } as IFormValue
            }
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Please input name!' }]}
              label="Name"
            >
              <Input placeholder="Enter category name" />
            </Form.Item>

            <Form.Item name="slug" label="Slug">
              <Input placeholder="Custom friendly slug" />
            </Form.Item>

            <Form.Item name="ordering" label="Ordering">
              <InputNumber />
            </Form.Item>

            <Form.Item name="description" label="Description">
              <Input.TextArea rows={3} />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              style={{ float: 'right' }}
              loading={this.state.submitting}
            >
              Submit
            </Button>
          </Form>
        </Page>
      </>
    );
  }
}

export default withPrivileges(CategoryCreate, [PRIVILEGES.STREAM_CATEGORIES]);
