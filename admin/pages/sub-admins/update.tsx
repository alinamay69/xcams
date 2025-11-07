import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { SubAdminForm } from '@components/user/sub-admin-form';
import { UpdatePaswordForm } from '@components/user/update-password-form';
import { PRIVILEGES } from '@lib/utils';
import { authService } from '@services/index';
import { subAdminService } from '@services/sub-admin.service';
import { message, Tabs } from 'antd';
import Head from 'next/head';
import { PureComponent } from 'react';
import { IUser } from 'src/interfaces';

interface IProps {
  id: string;
}

class SubAdminUpdate extends PureComponent<IProps> {
  static async getInitialProps(ctx) {
    return {
      ...ctx.query
    };
  }

  state = {
    pwUpdating: false,
    updating: false,
    fetching: false,
    user: {} as IUser
  };

  async componentDidMount() {
    const { id } = this.props;

    try {
      this.setState({ fetching: true });
      const resp = await subAdminService.findById(id);
      this.setState({ user: resp.data });
    } catch (e) {
      message.error('Error while fecting user!');
    } finally {
      this.setState({ fetching: false });
    }
  }

  async submit(data: any) {
    const { id } = this.props;
    try {
      this.setState({ updating: true });
      const updated = await subAdminService.update(id, data);
      this.setState({ user: updated.data });
      message.success('Updated successfully');
    } catch (e) {
      // TODO - exact error message
      const error = await e;
      message.error(error && (error.message || 'An error occurred, please try again!'));
    } finally {
      this.setState({ updating: false });
    }
  }

  async updatePassword(data: any) {
    const { id } = this.props;
    try {
      this.setState({ pwUpdating: true });
      await authService.updatePassword(data.password, id, 'user');
      message.success('Password has been updated!');
    } catch (e) {
      message.error('An error occurred, please try again!');
    } finally {
      this.setState({ pwUpdating: false });
    }
  }

  render() {
    const {
      pwUpdating, user, updating, fetching
    } = this.state;

    return (
      <>
        <Head>
          <title>Sub Admin update</title>
        </Head>
        <Page>
          <BreadcrumbComponent
            breadcrumbs={[{ title: 'Sub Admin', href: '/sub-admins' }, { title: 'Update' }]}
          />
          {fetching ? (
            <Loader />
          ) : (
            <Tabs defaultActiveKey="basic" tabPosition="top">
              <Tabs.TabPane tab={<span>Basic info</span>} key="basic">
                <SubAdminForm
                  onFinish={this.submit.bind(this)}
                  user={user}
                  updating={updating}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab={<span>Change password</span>} key="password">
                <UpdatePaswordForm onFinish={this.updatePassword.bind(this)} updating={pwUpdating} />
              </Tabs.TabPane>
            </Tabs>
          )}
        </Page>
      </>
    );
  }
}

export default withPrivileges(SubAdminUpdate, [PRIVILEGES.SUB_ADMINS]);
