import { formatDate } from '@lib/date';
import { Table, Tag } from 'antd';
import { TableProps } from 'antd/lib/table';
import { IEarning } from 'src/interfaces/earning';

interface IProps extends TableProps<IEarning> {}

export function TableListEarning({
  dataSource, rowKey, pagination, onChange
}: IProps) {
  const columns = [
    {
      title: 'Transaction ID',
      dataIndex: 'transactionTokenId',
      key: 'transactionTokenId'
    },
    {
      title: 'Transaction Date',
      dataIndex: 'createdAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date, 'DD/MM/YYYY HH:mm')}</span>;
      }
    },
    {
      title: 'User',
      dataIndex: 'sourceInfo',
      render(sourceInfo) {
        return (
          <span>
            {sourceInfo?.name || sourceInfo?.username || 'N/A'}
          </span>
        );
      }
    },
    {
      title: 'Transaction Type',
      dataIndex: 'type',
      render(type: string) {
        switch (type) {
          case 'monthly_subscription':
            return <Tag color="red">Monthly Subscription</Tag>;
          case 'yearly_subscription':
            return <Tag color="red">Yearly Subscription</Tag>;
          case 'sale_video':
            return <Tag color="#FFCF00">PPV Purchase</Tag>;
          case 'digital':
            return <Tag color="blue">Digital Product</Tag>;
          case 'physical':
            return <Tag color="blue">Physical Product</Tag>;
          case 'stream_private':
            return <Tag color="yellow">Private Show</Tag>;
          case 'tip':
            return <Tag color="magenta">Tip</Tag>;
          case 'auction_product':
            return <Tag color="magenta">Auction Product</Tag>;
          case 'auction_video':
            return <Tag color="magenta">Auction Video</Tag>;
          case 'auction_gallery':
            return <Tag color="magenta">Auction Gallery</Tag>;
          default:
            return <Tag color="#936dc9">{type}</Tag>;
        }
      }
    },
    {
      title: 'Gross Price',
      key: 'grossPrice',
      dataIndex: 'grossPrice',
      render: (grossPrice: number) => (grossPrice ? grossPrice.toFixed(2) : ''),
      sorter: true
    },
    {
      title: 'Admin Commission',
      dataIndex: 'commission',
      render(commission: number) {
        return (
          <span>
            {commission}
            %
          </span>
        );
      }
    },
    {
      title: 'Net Price',
      key: 'netPrice',
      dataIndex: 'netPrice',
      render: (netPrice: number) => (netPrice ? netPrice.toFixed(2) : ''),
      sorter: true
    },
    // {
    //   title: 'Payment Method',
    //   dataIndex: 'paymentMethod',
    //   render(paymentMethod: string) {
    //     switch (paymentMethod) {
    //       case 'ccbill':
    //         return <Tag color="gold">CCBill</Tag>;
    //       case 'verotel':
    //         return <Tag color="orange">Verotel</Tag>;
    //       case 'wallet':
    //         return <Tag color="cyan">Wallet</Tag>;
    //       default:
    //         return <Tag color="#FFCF00">{paymentMethod}</Tag>;
    //     }
    //   }
    // },
    {
      title: 'Payment Status',
      dataIndex: 'transactionStatus',
      render(transactionStatus: string) {
        switch (transactionStatus) {
          case 'paid': case 'success':
            return <Tag color="success">Success</Tag>;
          case 'pending': case 'created':
            return <Tag color="warning">Created</Tag>;
          case 'cancelled':
            return <Tag color="danger">Cancelled</Tag>;
          case 'chargeback':
            return <Tag color="danger">Chargeback</Tag>;
          default:
            return <Tag color="#FFCF00">{transactionStatus}</Tag>;
        }
      }
    },
    {
      title: 'Payout Status',
      dataIndex: 'payoutStatus',
      render(payoutStatus: string) {
        switch (payoutStatus) {
          case 'done':
            return <Tag color="green" style={{ textTransform: 'capitalize' }}>Paid</Tag>;
          case 'pending':
            return <Tag color="orange" style={{ textTransform: 'capitalize' }}>Unpaid</Tag>;
          case 'rejected':
            return <Tag color="red" style={{ textTransform: 'capitalize' }}>Rejected</Tag>;
          default:
            return <Tag color="#FFCF00">{payoutStatus}</Tag>;
        }
      }
    }
  ];
  return (
    <div className="table-responsive">
      <Table
        // loading={loading}
        dataSource={dataSource}
        columns={columns}
        rowKey={rowKey}
        pagination={pagination}
        onChange={onChange.bind(this)}
      />
    </div>
  );
}

export default TableListEarning;
