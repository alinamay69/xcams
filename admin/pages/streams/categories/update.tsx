import { HomeOutlined } from '@ant-design/icons';
import withPrivileges from '@components/auth/privileges';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { PRIVILEGES } from '@lib/utils';
import { categoryService } from '@services/category-service';
import {
  Breadcrumb, Button, Form, Input, InputNumber, message
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import Router from 'next/router';
import { PureComponent } from 'react';

interface IFormValue {
  name: string;
  slug: string;
  ordering: number;
  description: string;
}
class CategoryUpdate extends PureComponent<any> {
  state = {
    submitting: false,
    fetching: true,
    category: null
  };

  static async getInitialProps(ctx) {
    return ctx.query;
  }

  async componentDidMount() {
    try {
      const resp = await categoryService.findById(this.props.id);
      this.setState({ category: resp.data });
    } catch (e) {
      message.error('Category not found!');
    } finally {
      this.setState({ fetching: false });
    }
  }

  async submit(data: any) {
    try {
      this.setState({ submitting: true });
      await categoryService.update(this.props.id, data);
      message.success('Updated successfully');
      setTimeout(() => {
        Router.back();
      }, 500);
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
      this.setState({ submitting: false });
    }
  }

  render() {
    const { category } = this.state;
    return (
      <>
        <Head>
          <title>Update category</title>
        </Head>
        <div style={{ marginBottom: '16px' }}>
          <Breadcrumb>
            <Breadcrumb.Item href="/">
              <HomeOutlined />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Link href="/streams/categories" as="/streams/categories">
                <a>Categories</a>
              </Link>
              {/* <span>Categories</span> */}
            </Breadcrumb.Item>
            {category && <Breadcrumb.Item>{category.name}</Breadcrumb.Item>}
            <Breadcrumb.Item>Update</Breadcrumb.Item>
          </Breadcrumb>
        </div>

        <Page>
          {!category ? (
            <Loader />
          ) : (
            <Form
              onFinish={this.submit.bind(this)}
              initialValues={category as IFormValue}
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
          )}
        </Page>
      </>
    );
  }
}

export default withPrivileges(CategoryUpdate, [PRIVILEGES.STREAM_CATEGORIES]);
