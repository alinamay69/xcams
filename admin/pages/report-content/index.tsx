import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import ReportContentTableList from '@components/report-category/report-content-table-list';
import { PRIVILEGES } from '@lib/utils';
import { reportContentService, videoService } from '@services/index';
import { Layout, message, Modal } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';

class index extends PureComponent {
  state = {
    loading: false,
    submiting: false,
    limit: 10,
    offset: 0,
    reportList: [],
    totalReport: 0,
    previewVideo: null,
    sort: 'desc',
    sortBy: 'updatedAt'
  };

  componentDidMount() {
    this.getData();
  }

  async handleDeleteObject(report: any) {
    if (report.status === 'deleted') {
      message.error('Content was deleted!');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this content')) return;

    try {
      this.setState({ submiting: true });
      await reportContentService.deleteContent(report._id);
      this.getData();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    } finally {
      this.setState({ submiting: false });
    }
  }

  async handleViewObject(report) {
    if (report.status === 'deleted') {
      message.error('Content was deleted!');
      return;
    }

    if (report.target === 'gallery') {
      Router.push({
        pathname: '/gallery/update',
        query: { id: report.targetId }
      }, `/gallery/update?id=${report.targetId}`);
      return;
    }

    try {
      await this.setState({ submiting: true });
      const resp = await videoService.findById(report.targetId);
      this.setState({ previewVideo: resp.data });
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    } finally {
      this.setState({ submiting: false });
    }
  }

  async handleReject(report) {
    if (report.status !== 'reported') {
      message.error('Content has been resolved');
      return;
    }

    try {
      this.setState({ submiting: true });
      await reportContentService.rejectReport(report._id);
      message.success('Rejected successfully!');
      this.getData();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    } finally {
      this.setState({ submiting: false });
    }
  }

  async handleTabChange(data, _filter, sorter) {
    const sort = sorter?.order === 'ascend' ? 'asc' : 'desc';
    const sortBy = sorter?.field || 'updatedAt';
    await this.setState({
      offset: data.current - 1,
      sort,
      sortBy
    });
    this.getData();
  }

  async getData() {
    const {
      limit, offset, sort, sortBy
    } = this.state;
    try {
      await this.setState({ loading: true });
      const resp = await reportContentService.search({
        limit,
        offset: offset * limit,
        sort,
        sortBy,
        contentType: 'video'
      });
      await this.setState({
        reportList: resp.data.data,
        totalReport: resp.data.total,
        loading: false
      });
    } catch (error) {
      message.error(error?.message || 'An error occured. Please try again.');
      this.setState({ loading: false });
    }
  }

  render() {
    const {
      limit, loading, submiting, reportList, totalReport, previewVideo
    } = this.state;
    return (
      <Layout>
        <Head>
          <title>Reports </title>
        </Head>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Report list' }]} />
        <Page>
          <div className="report-list-table">
            <ReportContentTableList
              items={reportList}
              searching={loading}
              total={totalReport}
              onChange={this.handleTabChange.bind(this)}
              pageSize={limit}
              submiting={submiting}
              onDeleteObject={this.handleDeleteObject.bind(this)}
              onOpenObject={this.handleViewObject.bind(this)}
              onReject={this.handleReject.bind(this)}
            />
          </div>
          <Modal
            width={768}
            key={`video_${previewVideo?._id}`}
            title={previewVideo?.title}
            footer={null}
            onCancel={() => this.setState({ previewVideo: null })}
            visible={!!previewVideo}
            destroyOnClose
          >
            <video style={{ width: '100%', maxHeight: '400px' }} controls autoPlay>
              <source src={previewVideo?.video?.url} type="video/mp4" />
              Your browser does not support HTML video.
            </video>
          </Modal>
        </Page>
      </Layout>
    );
  }
}

export default withPrivileges(index, [PRIVILEGES.REPORT_CONTENT]);
