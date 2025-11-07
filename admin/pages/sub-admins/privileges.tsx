import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import PrivilegesForm from '@components/user/privileges-form';
import { PRIVILEGES } from '@lib/utils';
import { subAdminService } from '@services/sub-admin.service';
import { message } from 'antd';
import Head from 'next/head';
import { PureComponent } from 'react';

interface IProps {
  userId: string;
}

class Privileges extends PureComponent<IProps> {
  static async getInitialProps(ctx) {
    return {
      ...ctx.query
    };
  }

  state = {
    updating: false,
    fetching: false,
    privileges: []
  };

  async componentDidMount() {
    const { userId } = this.props;
    try {
      this.setState({ fetching: true });
      const res = await subAdminService.search({
        userId
      });
      this.setState({ privileges: res.data.data });
    } catch (e) {
      message.error('Error while fecting privileges!');
    } finally {
      this.setState({ fetching: false });
    }
  }

  async submit(data: any) {
    const { userId } = this.props;
    try {
      this.setState({ updating: true });
      await subAdminService.grantPrivileges(userId, { privilege: data });
      message.success('Updated successfully');
    } catch (e) {
      // TODO - exact error message
      const error = await e;
      message.error(error && (error.message || 'An error occurred, please try again!'));
    } finally {
      this.setState({ updating: false });
    }
  }

  render() {
    const {
      privileges, updating, fetching
    } = this.state;

    return (
      <>
        <Head>
          <title>Grant Privileges</title>
        </Head>
        <Page>
          <BreadcrumbComponent
            breadcrumbs={[{ title: 'Sub Admins', href: '/sub-admins' }, { title: 'Grant Privileges' }]}
          />
          {fetching ? (
            <Loader />
          ) : (
            <PrivilegesForm
              onFinish={this.submit.bind(this)}
              data={privileges}
              updating={updating}
            />
          )}
        </Page>
      </>
    );
  }
}

export default withPrivileges(Privileges, [PRIVILEGES.SUB_ADMINS]);
