import NumberFormat from '@components/common/layout/numberformat';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Table, Tag } from 'antd';
import React from 'react';
import { IUser } from 'src/interfaces';
import { IEarning } from 'src/interfaces/earning';
import { capitalizeFirstLetter, formatDate } from 'src/lib';

interface IProps {
  earnings: IEarning[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
  // eslint-disable-next-line camelcase
  role_data: 'model' | 'studio';
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function EarningIndependentTable({
  earnings,
  searching,
  total,
  pageSize,
  onChange,
  // eslint-disable-next-line camelcase
  role_data
}: IProps) {
  const columns = [
    {
      title: formatMessage('reference'),
      dataIndex: 'transactionTokenId',
      key: 'transactionTokenId',
      width: 100,
      fixed: 'left',
      render: (transactionTokenId) => transactionTokenId?.slice(16, 24).toUpperCase() || 'N/A'
    },
    {
      title: formatMessage('date'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      render: (createdAt: Date) => <span>{formatDate(createdAt)}</span>,
      sorter: true
    },
    {
      title: formatMessage('from'),
      dataIndex: 'sourceInfo',
      key: 'from',
      render: (sourceInfo: IUser) => (sourceInfo?.displayName || sourceInfo?.username || 'N/A')
    },
    {
      title: formatMessage('to'),
      dataIndex: 'targetInfo',
      key: 'to',
      render: (targetInfo: IUser) => targetInfo?.username || 'N/A'
    },
    {
      title: formatMessage('transactionType'),
      dataIndex: 'type',
      width: 200,
      key: 'type',
      render(type: string) {
        switch (type) {
          case 'sale_custom_video':
            return <Tag color="red">Sale Custom Video</Tag>;
          case 'sale_video':
            return <Tag color="magenta"><FormatTranslation id="common:saleVideo" /></Tag>;
          case 'sale_product':
            return <Tag color="volcano"><FormatTranslation id="common:saleProduct" /></Tag>;
          case 'sale_photo':
            return <Tag color="orange"><FormatTranslation id="common:salePhoto" /></Tag>;
          case 'tip':
            return <Tag color="gold"><FormatTranslation id="common:tip" /></Tag>;
          case 'stream_private':
            return <Tag color="blue"><FormatTranslation id="common:private" /></Tag>;
          case 'stream_group':
            return <Tag color="green"><FormatTranslation id="common:group" /></Tag>;
          case 'snapchat':
            return <Tag color="purple">Monthly Snapchat Subscription</Tag>;
          case 'monthly_subscription':
            return <Tag color="#FFFF66">Gold Monthly Subscription</Tag>;
          case 'yearly_subscription':
            return <Tag color="#FFCC00">Gold Yearly Subscription</Tag>;
          case 'platinum_monthly_subscription':
            return <Tag color="#40F4D0">Platinum Monthly Subscription</Tag>;
          case 'platinum_yearly_subscription':
            return <Tag color="#00CED1">Platinum Yearly Subscription</Tag>;
          case 'diamond_monthly_subscription':
            return <Tag color="#87CEFA">Diamond Monthly Subscription</Tag>;
          case 'diamond_yearly_subscription':
            return <Tag color="#00BFFF ">Diamond Yearly Subscription</Tag>;
          case 'auction_product':
            return <Tag color="yellow">Auction Product</Tag>;
          case 'auction_video':
            return <Tag color="yellow">Auction Video</Tag>;
          case 'auction_gallery':
            return <Tag color="yellow">Auction Gallery</Tag>;
          default:
            return <Tag>{type}</Tag>;
        }
      }
    },
    {
      title: formatMessage('tokensReceived'),
      dataIndex: 'grossPrice',
      key: 'grossPrice',
      render: (grossPrice: number) => <NumberFormat value={grossPrice} />
    },
    // {
    //   title: 'Net Price',
    //   dataIndex: 'netPrice',
    //   key: 'netPrice',
    //   render: (netPrice: number) => <NumberFormat value={netPrice} />,
    //   sorter: true
    // },
    {
      title: formatMessage('conversionRate'),
      dataIndex: 'conversionRate',
      key: 'conversionRate'
    },
    // {
    //   title: `${capitalizeFirstLetter(role_data)} Earning Money`,
    //   dataIndex: 'price',
    //   key: 'price',
    //   render: (price: number) => <NumberFormat value={price} />
    // },
    // {
    //   title: `${capitalizeFirstLetter(role_data)} Commission`,
    //   dataIndex: 'commission',
    //   key: 'commission',
    //   render: (commission: number) => <NumberFormat value={commission} suffix="%" />
    // },
    {
      title: formatMessage('adminEarnings'),
      children: [
        {
          title: '%',
          id: 'adminIndependentCommission',
          dataIndex: 'commission',
          with: 50,
          render(commission: number) {
            return <span>{100 - commission}</span>;
          },
          onCell: () => ({ bordered: true })
        },
        {
          title: 'Tks',
          id: 'adminIndependentToken',
          with: 50,
          render: (_, record) => ((record.grossPrice - record.netPrice)).toFixed(2),
          onCell: () => ({ bordered: true })
        },
        {
          title: 'Amt',
          id: 'adminIndependentAmount',
          with: 50,
          render: (_, record) => ((record.grossPrice - record.netPrice) * record.conversionRate).toFixed(2),
          onCell: () => ({ bordered: true })

        }
      ]
    },
    {
      title: `${capitalizeFirstLetter(role_data)} Earnings`,
      children: [
        {
          title: '%',
          id: 'independentCommission',
          dataIndex: 'commission',
          with: 50,
          render(commission: number) {
            return <span>{commission}</span>;
          },
          onCell: () => ({ bordered: true })
        },
        {
          title: 'Tks',
          id: 'independentToken',
          dataIndex: 'netPrice',
          with: 50,
          render: (netPrice: number) => netPrice.toFixed(2),
          onCell: () => ({ bordered: true })
        },
        {
          title: 'Amt',
          id: 'independentAmount',
          dataIndex: 'price',
          with: 50,
          render: (price: number) => price.toFixed(2),
          onCell: () => ({ bordered: true })
        }
      ]
    },
    {
      title: formatMessage('payoutStatus'),
      key: 'payoutStatus',
      dataIndex: 'payoutStatus',
      render: (payoutStatus: string) => {
        switch (payoutStatus) {
          case 'done': case 'paid': return <span><FormatTranslation id="common:paid" /></span>;
          case 'rejected': return <span><FormatTranslation id="common:rejected" /></span>;
          case 'pending': return <span><FormatTranslation id="common:pending" /></span>;
          case 'approved': return <span><FormatTranslation id="common:approved" /></span>;
          default: return <span>{payoutStatus}</span>;
        }
      }
    }
  ] as any;
  const dataSource = earnings.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="model-earnings-table"
      pagination={{
        total,
        pageSize,
        showSizeChanger: false,
        position: ['bottomCenter']
      }}
      scroll={{ x: 2000 }}
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange}
      bordered
      components={{
        body: {
          cell: customCell
        }
      }}
      locale={{
        emptyText: formatMessage('errNoData')
      }}
    />
  );
}

export default EarningIndependentTable;
