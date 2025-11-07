import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { PRIVILEGES } from '@lib/utils';
import { performerCategoryService } from '@services/perfomer-category.service';
import {
  Button, Form, Input, InputNumber, message
} from 'antd';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';

const WYSIWYG = dynamic(() => import('@components/wysiwyg'), {
  ssr: false
});

interface IFormValue {
  name: string;
  slug: string;
  ordering: number;
  description: string;
}

class CategoryCreate extends PureComponent<any> {
  private _content: string = '';

  state = {
    submitting: false
  };

  async submit(data: any) {
    try {
      this.setState({ submitting: true });

      const submitData = {
        ...data,
        content: this._content
      };
      await performerCategoryService.create(submitData);
      message.success('Created successfully');
      Router.back();
      // TODO - redirect
    } catch (e) {
      // TODO - check and show error here
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    } finally {
      this.setState({ submitting: false });
    }
  }

  contentChange(content: string) {
    this._content = content;
  }

  render() {
    return (
      <>
        <Head>
          <title>Create new category</title>
        </Head>
        <BreadcrumbComponent
          breadcrumbs={[
            { title: 'Performer categories', href: '/performer/category' },
            { title: 'Create new category' }
          ]}
        />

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
              <WYSIWYG
                onChange={this.contentChange.bind(this)}
                html={this._content}
              />
            </Form.Item>

            <Form.Item
              name="metaTitle"
              label="Meta title"
              help="Meta title will overwrite default title in user end if provided"
            >
              <Input placeholder="Enter custom meta title" />
            </Form.Item>
            <Form.Item
              name="metaDescription"
              label="Meta description"
              help="Meta description will overwrite default description in user end if provided. Meta description should be max 170 characters"
            >
              <Input.TextArea placeholder="Enter custom meta description" />
            </Form.Item>
            <Form.Item
              name="metaKeyword"
              label="Meta keyword"
              help="Meta keywords"
            >
              <Input placeholder="Enter custom meta keywords" />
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

export default withPrivileges(CategoryCreate, [PRIVILEGES.CATEGORIES]);
