import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { FormReportCategory } from '@components/report-category/form';
import { PRIVILEGES } from '@lib/utils';
import { reportCategoryService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';

class createReportCategory extends PureComponent {
  state = {
    submiting: false
  };

  async submit(data: any) {
    try {
      this.setState({ submiting: true });
      await reportCategoryService.create(data);
      message.success('Created successfully');
      Router.push('/report-content/list-report-category');
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Something went wrong, please try again!');
    } finally {
      this.setState({ submiting: false });
    }
  }

  render() {
    const { submiting } = this.state;
    return (
      <>
        <Head>
          <title>New report category</title>
        </Head>
        <BreadcrumbComponent
          breadcrumbs={[{ title: 'List report category', href: '/report-content/list-report-category' }, { title: 'New report category' }]}
        />
        <Page>
          <FormReportCategory onFinish={this.submit.bind(this)} submiting={submiting} />
        </Page>
      </>
    );
  }
}

export default withPrivileges(createReportCategory, [PRIVILEGES.REPORT_CONTENT]);
