/* eslint-disable react/destructuring-assignment */
import NumberFormat from '@components/common/layout/numberformat';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Table, Tag } from 'antd';
import React from 'react';
import { IUser } from 'src/interfaces';
import { IEarning } from 'src/interfaces/earning';
import { capitalizeFirstLetter, formatDate } from 'src/lib';

import style from './earning-studio-operated-table.module.less';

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

function EarningStudioOperatedTable({
  earnings,
  searching,
  total,
  pageSize,
  onChange,
  // eslint-disable-next-line camelcase
  role_data
}: IProps) {
  // const fixed = dataSource?.length > 0;
  const columns = [
    {
      title: formatMessage('reference'),
      dataIndex: 'transactionTokenId',
      key: 'transactionTokenId',
      render: (transactionTokenId) => transactionTokenId?.slice(16, 24).toUpperCase() || 'N/A',
      fixed: 'left'
    },
    {
      title: '',
      children: [
        {
          title: formatMessage('date'),
          key: 'createdAt',
          dataIndex: 'createdAt',
          render: (createdAt: Date) => <span>{formatDate(createdAt)}</span>,
          with: 100,
          sorter: true
        },
        {
          title: formatMessage('from'),
          dataIndex: 'sourceInfo',
          key: 'from',
          with: 100,
          render: (sourceInfo: IUser) => (sourceInfo?.displayName || sourceInfo?.username || 'N/A')
        },
        {
          title: formatMessage('to'),
          dataIndex: 'targetInfo',
          key: 'to',
          with: 100,
          render: (targetInfo: IUser) => targetInfo?.username || 'N/A'
        },
        {
          title: formatMessage('transactionType'),
          dataIndex: 'type',
          with: 200,
          key: 'type',
          render(type: string) {
            switch (type) {
              case 'monthly_subscription':
                return <Tag color="red">Monthly Subscription</Tag>;
              case 'yearly_subscription':
                return <Tag color="purple">Yearly Subscription</Tag>;
              case 'sale_custom_video':
                return <Tag color="violet">Sale Custom Video</Tag>;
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
          key: 'grossPrice',
          with: 100,
          render: (_, record) => <NumberFormat value={record.originalPrice} />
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
          with: 100,
          key: 'conversionRate'
        }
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
      ]
    },
    {
      title: formatMessage('adminToStudioTransaction'),
      className: style['admin-to-studio-transaction'],
      style: { display: 'block' },
      children: [
        {
          title: formatMessage('adminEarnings'),
          children: [
            {
              title: '%',
              id: 'adPercent',
              with: 50,
              dataIndex: 'studioToModel',
              onCell: () => ({ bordered: true }),
              render: (_, record) => 100 - ((record.grossPrice * 100) / record.originalPrice) || 'N/A'
            },
            {
              title: 'Tks',
              id: 'adToken',
              with: 50,
              dataIndex: 'studioToModel',
              onCell: () => ({ bordered: true }),
              render: (_, record) => <NumberFormat value={(record.originalPrice * (100 - ((record.grossPrice * 100) / record.originalPrice))) / 100 || 'N/A'} />
            },
            {
              title: 'Amt',
              id: 'adAmount',
              with: 50,
              dataIndex: 'studioToModel',
              onCell: () => ({ bordered: true }),
              render: (_, record) => <NumberFormat value={((record.originalPrice * (100 - ((record.grossPrice * 100) / record.originalPrice))) / 100) * record.conversionRate || 'N/A'} />
            }
          ]
        },
        {
          title: ` Studio + ${capitalizeFirstLetter(role_data)} Share`,
          children: [
            {
              title: '%',
              id: 'smPercent',
              with: 50,
              onCell: () => ({ bordered: true }),
              render: (_, record) => ((record.grossPrice * 100) / record.originalPrice) || 'N/A'
            },
            {
              title: 'Tks',
              id: 'smToken',
              with: 50,
              onCell: () => ({ bordered: true }),
              render: (_, record) => <NumberFormat value={(record.originalPrice * ((record.grossPrice * 100) / record.originalPrice)) / 100 || 'N/A'} />
            },
            {
              title: 'Amt',
              id: 'smAmount',
              with: 50,
              dataIndex: 'studioToModel',
              onCell: () => ({ bordered: true }),
              render: (_, record) => <NumberFormat value={((record.originalPrice * ((record.grossPrice * 100) / record.originalPrice)) / 100) * record.conversionRate || 'N/A'} />
            }
          ]
        }
      ]
    },
    {
    },
    {
      title: formatMessage('studioToModelTransaction'),
      className: style['studio-to-model-transaction'],
      style: { display: 'block' },
      children: [
        {
          title: formatMessage('studioEarnings'),
          children: [
            {
              title: '%',
              id: 'studioPercent',
              dataIndex: 'commission',
              with: 50,
              render(commission: number) {
                return <span>{100 - commission}</span>;
              },
              onCell: () => ({ bordered: true })
            },
            {
              title: 'Tks',
              id: 'studioToken',
              with: 50,
              render: (_, record) => <NumberFormat value={((record.grossPrice - record.netPrice))} />,
              onCell: () => ({ bordered: true })
            },
            {
              title: 'Amt',
              id: 'studioAmount',
              with: 50,
              render: (_, record) => <NumberFormat value={((record.grossPrice - record.netPrice) * record.conversionRate)} />,
              onCell: () => ({ bordered: true })
            }
          ]
        },
        {
          title: formatMessage('modelEarnings'),
          children: [
            {
              title: '%',
              id: 'modelPercent',
              dataIndex: 'commission',
              with: 50,
              render(commission: number) {
                return <span>{commission}</span>;
              },
              onCell: () => ({ bordered: true })
            },
            {
              title: 'Tks',
              id: 'modelToken',
              dataIndex: 'netPrice',
              with: 50,
              render: (netPrice: number) => <NumberFormat value={netPrice} />,
              onCell: () => ({ bordered: true })
            },
            {
              title: 'Amt',
              id: 'modelAmount',
              dataIndex: 'price',
              with: 50,
              render: (price: number) => <NumberFormat value={price} />,
              onCell: () => ({ bordered: true })
            }
          ]
        },
        {
          title: formatMessage('payoutToModel'),
          key: 'modelPaid',
          dataIndex: 'payoutStatus',
          // render: (payoutStatus: string) => <span>{payoutStatus === 'pending' ? 'Pending' : 'Paid'}</span>,
          render: (payoutStatus: string) => <span>{payoutStatus}</span>,
          onCell: () => ({ bordered: true })
        }
      ]
    }
  ] as any;
  const dataSource = earnings.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className={style['studio-earnings-table']}
      pagination={{
        total,
        pageSize,
        showSizeChanger: false,
        position: ['bottomCenter']
      }}
      scroll={{ x: 2400 }}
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

export default EarningStudioOperatedTable;
