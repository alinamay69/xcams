import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { SubAdminForm } from '@components/user/sub-admin-form';
import { getResponseError, PRIVILEGES } from '@lib/utils';
import { subAdminService } from '@services/sub-admin.service';
import { Layout, message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';

class SubAdminCreate extends PureComponent<{}> {
  state = {
    creating: false
  };

  async submit(data: any) {
    try {
      await this.setState({ creating: true });
      await subAdminService.create(data);
      message.success('Created successfully');
      Router.push('/sub-admins');
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err) || 'An error occurred, please try again!');
      this.setState({ creating: false });
    }
  }

  render() {
    const { creating } = this.state;
    return (
      <Layout>
        <Head>
          <title>New sub admin</title>
        </Head>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Sub Admins', href: '/sub-admins' }, { title: 'New sub admin' }]} />
        <Page>
          <SubAdminForm
            onFinish={this.submit.bind(this)}
            updating={creating}
          />
        </Page>
      </Layout>
    );
  }
}

export default withPrivileges(SubAdminCreate, [PRIVILEGES.SUB_ADMINS]);
