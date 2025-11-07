import { Table } from 'antd';

interface IProps {
  list?:any
}
function BiddingList({ list = null }:IProps) {
  const columns = [
    {
      title: 'Top',
      dataIndex: 'index',
      render(_, __, index) {
        return (
          <p>
            {index + 1}
          </p>
        );
      }
    },
    {
      title: 'Username',
      dataIndex: 'username'
    },
    {
      title: 'Tokens',
      dataIndex: 'token',
      render(token) {
        return (
          <p>
            {token}
            {' '}
            Tokens
          </p>
        );
      }
    }
  ];

  return (
    <Table
      dataSource={list}
      columns={columns}
      rowKey="_id"
      // scroll={{ x: 700, y: 650 }}
      pagination={false}
    />
  );
}
export default BiddingList;
