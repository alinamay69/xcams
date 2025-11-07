import { DeleteOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { formatDate } from '@lib/date';
import {
  Button, Input,
  Menu, Space, Table,
  Tag
} from 'antd';
import Link from 'next/link';
import React from 'react';
import { IProduct } from 'src/interfaces';

import style from './products-table.module.less';

interface IProps {
  products: IProduct[];
  searching: boolean;
  total: number;
  pageSize: number;
  remove?: Function;
  onChange(pagination, filters, sorter, extra): Function;
}

function ProductsTable({
  products,
  searching,
  total,
  pageSize,
  onChange,
  remove = () => {}
}: IProps) {
  const columns = [
    {
      title: formatMessage('productImage'),
      dataIndex: 'image',
      key: 'image',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render: (image: string, product: IProduct) => (
        <Link
          href={{
            pathname: '/account/performer/products/update',
            query: { id: product._id, product: JSON.stringify(product) }
          }}
          as={`/account/performer/products/${product._id}/update`}
        >
          <a>
            <img src={image || '/no-image.png'} alt="" style={{ borderRadius: '10px' }} />
          </a>
        </Link>
      )
    },
    {
      title: formatMessage('name'),
      dataIndex: 'name',
      key: 'q',
      render: (name: string, product: IProduct) => (
        <Link
          href={{
            pathname: '/account/performer/products/update',
            query: { id: product._id, product: JSON.stringify(product) }
          }}
          as={`/account/performer/products/${product._id}/update`}
        >
          <a>{name}</a>
        </Link>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? '#ff0066' : undefined }} />
      ),
      filterDropdown: ({
        setSelectedKeys,
        confirm,
        clearFilters
      }: any) => (
        <div style={{ padding: 5 }}>
          <Input
            placeholder={formatMessage('productName')}
            size="large"
            onChange={(event) => {
              if (!event.target.value) {
                setSelectedKeys([]);
                clearFilters();
              }
            }}
            onPressEnter={(event) => {
              setSelectedKeys([event.currentTarget.value]);
              confirm();
            }}
            allowClear
          />
        </div>
      )
    },
    {
      title: formatMessage('type'),
      dataIndex: 'type',
      key: 'type',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? '#ff0066' : undefined }} />
      ),
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters
      }: any) => (
        <div style={{ padding: 5 }}>
          <Menu
            style={{ borderRight: 'none' }}
            onSelect={(param) => {
              setSelectedKeys([param.key]);
              confirm();
            }}
            selectedKeys={selectedKeys}
          >
            <Menu.Item key="physical"><FormatTranslation id="common:typeProPhysical" /></Menu.Item>
            <Menu.Item key="digital"><FormatTranslation id="common:typeProDigital" /></Menu.Item>
          </Menu>
          <Button
            onClick={() => {
              setSelectedKeys([]);
              clearFilters();
            }}
            style={{
              width: '100%',
              color: selectedKeys.length ? '#ff0066' : undefined,
              borderColor: selectedKeys.length ? '#ff0066' : undefined
            }}
          >
            <FormatTranslation id="common:reset" />
          </Button>
        </div>
      ),
      render: (type) => <span style={{ textTransform: 'capitalize' }}>{type}</span>
    },
    {
      title: formatMessage('tokens'),
      dataIndex: 'token',
      key: 'token',
      sorter: true
    },
    {
      title: formatMessage('inStock'),
      dataIndex: 'stock',
      key: 'stock',
      render: (stock, item) => {
        if (item.isAuction) {
          return <span>1</span>;
        }
        return <span>{item.type === 'physical' ? stock : null}</span>;
      },
      sorter: true,
      responsive: ['xxl', 'xl', 'lg', 'md']
    },
    {
      title: formatMessage('isPublish'),
      key: 'publish',
      dataIndex: 'publish',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render: (text: boolean) => (
        <span className="uppercase">{text ? formatMessage('yes') : formatMessage('no')}</span>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? '#ff0066' : undefined }} />
      ),
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters
      }: any) => (
        <div style={{ padding: 5 }}>
          <Menu
            style={{ borderRight: 'none' }}
            onSelect={(param) => {
              setSelectedKeys([param.key]);
              confirm();
            }}
            selectedKeys={selectedKeys}
          >
            <Menu.Item key="true"><FormatTranslation id="common:yes" /></Menu.Item>
            <Menu.Item key="false"><FormatTranslation id="common:no" /></Menu.Item>
          </Menu>
          <Button
            onClick={() => {
              setSelectedKeys([]);
              clearFilters();
            }}
            style={{
              width: '100%',
              color: selectedKeys.length ? '#ff0066' : undefined,
              borderColor: selectedKeys.length ? '#ff0066' : undefined
            }}
          >
            <FormatTranslation id="common:reset" />
          </Button>
        </div>
      )
    },
    {
      title: 'is Auction?',
      key: 'isAuction',
      dataIndex: 'isAuction',
      render(isAuction: boolean) {
        switch (isAuction) {
          case true:
            return <Tag color="green" style={{ textTransform: 'capitalize' }}><FormatTranslation id="common:yes" /></Tag>;
          case false:
            return <Tag color="red" style={{ textTransform: 'capitalize' }}><FormatTranslation id="common:no" /></Tag>;
          default: return <Tag color="default">{isAuction}</Tag>;
        }
      }
    },
    {
      title: formatMessage('createdAt'),
      key: 'auctionEndAt',
      sorted: true,
      render(record) {
        return <span>{record?.isAuction ? formatDate(record?.auctionEnd, 'lll') : formatDate(record?.createdAt, 'lll')}</span>;
      }
    },
    {
      title: formatMessage('action'),
      key: 'action',
      render: (product: IProduct) => {
        const { _id } = product;
        return (
          <Space size="middle">
            <Link
              as={`/account/performer/products/${_id}/update`}
              href={{
                pathname: '/account/performer/products/update',
                query: { id: _id, product: JSON.stringify(product) }
              }}
            >
              <a style={{ color: 'gray' }}>
                <EditOutlined />
              </a>
            </Link>
            <DeleteOutlined onClick={() => remove(_id)} />
          </Space>
        );
      }
    }
  ] as any;
  const dataSource = products.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className={style['products-table']}
      pagination={{
        total,
        pageSize
      }}
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange}
    />
  );
}

export default ProductsTable;
