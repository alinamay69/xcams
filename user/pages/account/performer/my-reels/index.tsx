import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import TableListReels from '@components/videos/talble-list-reels';
import { reelsService } from '@services/reels.service';
import {
  Button, Layout, message, PageHeader
} from 'antd';
import Router from 'next/router';
import { PureComponent } from 'react';

class ModelReels extends PureComponent<any> {
  static authenticate = true;

  static onlyPerformer = true;

  static layout = 'primary';

  state = {
    pagination: {} as any,
    searching: false,
    list: [] as any,
    limit: 10,
    filter: {} as any,
    sortBy: 'createdAt',
    sort: 'desc'
  };

  componentDidMount() {
    this.search();
  }

  handleTableChange = async (pagination, filters, sorter) => {
    const { pagination: paginationVal } = this.state;
    const pager = { ...paginationVal };
    pager.current = pagination.current;
    await this.setState({
      pagination: pager,
      sortBy: sorter.field || '',
      // eslint-disable-next-line no-nested-ternary
      sort: sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : ''
    });
    this.search(pager.current);
  };

  async search(page = 1) {
    try {
      const {
        filter, limit, sort, sortBy, pagination
      } = this.state;
      await this.setState({ searching: true });
      const resp = await reelsService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      this.setState({
        searching: false,
        list: resp.data.data,
        pagination: {
          ...pagination,
          total: resp.data.total,
          pageSize: limit
        }
      });
    } catch (e) {
      message.error('An error occurred, please try again');
      this.setState({ searching: false });
    }
  }

  async deleteVideo(id: string) {
    if (!window.confirm('Are you sure remove video?')) {
      return;
    }
    try {
      const { pagination } = this.state;
      await reelsService.delete(id);
      await this.search(pagination.current);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again');
    }
  }

  render() {
    const { list, searching, pagination } = this.state;

    return (
      <Layout>
        <PageTitle title="My reels" />
        <div className="main-container">
          <div className="header-page">
            <PageHeader
              onBack={() => Router.back()}
              backIcon={<ArrowLeftOutlined />}
              title="My reels"
              extra={(
                <Button
                  type="primary"
                  onClick={() => Router.push('/account/performer/my-reels/upload')}
                >
                  <PlusOutlined />
                  {' '}
                  New Upload
                </Button>
              )}
            />
          </div>
          <div className="table-responsive">
            <TableListReels
              dataSource={list}
              rowKey="_id"
              loading={searching}
              pagination={{ ...pagination, showSizeChanger: false }}
              onChange={this.handleTableChange.bind(this)}
              onDelete={this.deleteVideo.bind(this)}
            />
          </div>
        </div>
      </Layout>
    );
  }
}

export default (ModelReels);
