/* eslint-disable react/destructuring-assignment */
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Table } from 'antd';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { formatDate } from 'src/lib';

interface IProps {
  data: IPerformer[];
  searching: boolean;
  // pagination?: any;
  pageSize: number;
  total: number;
  update: Function;
  onChange(pagination, filters, sorter, extra): Function;
}

function StudioCommissionsTable({
  data,
  searching,
  total,
  pageSize,
  update,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('username'),
      key: 'username',
      dataIndex: 'username'
    },
    {
      title: formatMessage('cmmTip'),
      key: 'tipCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.tipCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('cmmPrivateCall'),
      key: 'privateCallCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.privateCallCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('comcmmGroupCallip'),
      key: 'groupCallCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.groupCallCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('cmmProduct'),
      key: 'productCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.productCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('cmmGallery'),
      key: 'albumCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.albumCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('cmmVideo'),
      key: 'videoCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.videoCommission}
            %
          </span>
        );
      }
    },
    {
      title: 'Custom Video Commission',
      key: 'customVideoCommission',
      dataIndex: 'commissionSetting',
      render(commissionSetting) {
        return (
          <span>
            {commissionSetting?.customVideoCommission}
            %
          </span>
        );
      }
    },
    {
      title: formatMessage('createdAt'),
      key: 'studioCommission',
      dataIndex: 'createdAt',
      render(createdAt: Date) {
        return <span>{formatDate(createdAt)}</span>;
      }
    },
    {
      title: formatMessage('actions'),
      key: 'actions',
      render: (record) => (
        <Button type="primary" onClick={() => update(record)}>
          <FormatTranslation id="common:update" />
        </Button>
      )
    }
  ];
  const dataSource = data.map((d) => ({ ...d, key: d._id }));
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      loading={searching}
      pagination={{ pageSize, total }}
      onChange={onChange}
      scroll={{ x: true }}
    />
  );
}

export default StudioCommissionsTable;
