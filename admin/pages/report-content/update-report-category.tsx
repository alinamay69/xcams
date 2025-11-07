import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { FormReportCategory } from '@components/report-category/form';
import { PRIVILEGES } from '@lib/utils';
import { reportCategoryService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';
import { IReportCategory } from 'src/interfaces';

interface IProps {
  id: string;
}
class updateReportCategory extends PureComponent<IProps> {
  state = {
    submiting: false,
    fetching: true,
    reportCategory: {} as IReportCategory
  };

  static async getInitialProps(ctx) {
    return ctx.query;
  }

  async componentDidMount() {
    const { id } = this.props;
    try {
      this.setState({ fetching: true });
      const resp = await reportCategoryService.findById(id);
      this.setState({ reportCategory: resp.data });
    } catch (e) {
      message.error('category not found!');
    } finally {
      this.setState({ fetching: false });
    }
  }

  async submit(data: any) {
    const { id } = this.props;
    try {
      this.setState({ submiting: true });
      await reportCategoryService.update(id, data);
      message.success('Updated successfully');
      Router.push('/report-content/list-report-category');
    } catch (e) {
      message.error('Something went wrong, please try again!');
    } finally {
      this.setState({ submiting: false });
    }
  }

  render() {
    const { reportCategory, submiting, fetching } = this.state;
    return (
      <>
        <Head>
          <title>Update Report Category</title>
        </Head>
        <BreadcrumbComponent
          breadcrumbs={[
            { title: 'Report Categories', href: '/report-content/list-report-category' },
            { title: 'Update Report Category' }
          ]}
        />
        <Page>
          {fetching ? (
            <Loader />
          ) : (
            <FormReportCategory reportCategory={reportCategory} onFinish={this.submit.bind(this)} submiting={submiting} />
          )}
        </Page>
      </>
    );
  }
}

export default withPrivileges(updateReportCategory, [PRIVILEGES.REPORT_CONTENT]);
