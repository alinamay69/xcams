import { FilterOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Col, Drawer, Menu, Row, Space
} from 'antd';
import classnames from 'classnames';
import React from 'react';
import {
  ICountry, IPerformerCategogies, IStreamingCategories
} from 'src/interfaces';

import style from './performer-filter.module.less';

type IProps = {
  countries?: ICountry[];
  categories?: IPerformerCategogies[];
  categoryStream?: IStreamingCategories[];
  // offset?: number;
  // limit?: number;
  gender?: string;
  category?: string;
  country?: string;
  setFilter: Function;
  clearFilter: () => void;
}

function PerformerFilter({
  countries = [],
  categories = [],
  setFilter,
  category = null,
  country = null,
  gender = '',
  clearFilter,
  categoryStream = []
}: IProps) {
  const [visible, setVisible] = React.useState<boolean>(false);
  const [selectedMenuKeys, setSelectedMenuKeys] = React.useState<string[]>([]);
  const [lastSelectedMenuKey, setLastSelectedMenuKey] = React.useState<string>();
  const onOpenChange = (keys: string[]) => {
    const menuKeys = keys.filter((key) => key !== lastSelectedMenuKey);
    setSelectedMenuKeys(menuKeys);
    setLastSelectedMenuKey(menuKeys[0]);
  };
  return (
    <>
      <Row align="middle" className={style['performer-filter']} justify="space-between">
        <Col>
          <Button
            icon={<FilterOutlined />}
            type="primary"
            onClick={() => setVisible(true)}
            className="mr-8"
          >
            <FormatTranslation id="common:filter" />
          </Button>
          <Space className="ant-space-wrap filter-mobile">
            <span style={{ fontWeight: 'bold' }}>
              <FormatTranslation id="common:popularFilter" />
              {' '}
              :
            </span>
            <Button
              onClick={clearFilter}
              className={classnames(gender === '' ? 'active' : '')}
              type="dashed"
            >
              <FormatTranslation id="common:all" />
            </Button>
            <Button
              onClick={() => setFilter('gender', gender === '' ? '' : 'female')}
              className={classnames(gender === 'female' ? 'active' : '')}
              type="dashed"
            >
              <FormatTranslation id="common:female" />
            </Button>
            {/* <Button
              onClick={() => setFilter('gender', gender === 'transgender' ? '' : 'transgender')}
              className={classnames(gender === 'transgender' ? 'active' : '')}
              type="dashed"
            >
              <FormatTranslation id="common:transgender" />
            </Button> */}
            <Button
              onClick={() => setFilter('gender', gender === 'male' ? '' : 'male')}
              className={classnames(gender === 'male' ? 'active' : '')}
              type="dashed"
            >
              <FormatTranslation id="common:male" />
            </Button>
          </Space>
        </Col>
      </Row>
      <Drawer
        visible={visible}
        placement="left"
        onClose={() => setVisible(false)}
        title={(
          <Row justify="space-between" align="middle">
            <Col>
              <FormatTranslation id="common:filterBy" />
              {' '}
              :
            </Col>
            <Col>
              <Button
                type="link"
                onClick={() => clearFilter()}
                size="small"
                style={{ marginRight: 10 }}
              >
                <FormatTranslation id="common:clearFilter" />
              </Button>
            </Col>
          </Row>
        )}
      >
        {/* Select multiple category */}

        <Menu
          mode="inline"
          style={{ borderRight: 0 }}
          multiple={false}
          onSelect={({ key }) => setFilter('category', key)}
          onDeselect={() => setFilter('category', '')}
          selectedKeys={[category]}
          openKeys={selectedMenuKeys}
          onOpenChange={onOpenChange}
        >
          <Menu.SubMenu title={formatMessage('categories')} key="category">
            {categories.length > 0
              && categories.map((c) => (
                <Menu.Item key={c._id}>{c.name}</Menu.Item>
              ))}
          </Menu.SubMenu>
        </Menu>
        <Menu
          mode="inline"
          style={{ borderRight: 0 }}
          onSelect={({ key }) => setFilter('gender', key)}
          onDeselect={() => setFilter('gender', '')}
          selectedKeys={[gender]}
          openKeys={selectedMenuKeys}
          onOpenChange={onOpenChange}
        >
          <Menu.SubMenu title={formatMessage('gender')} key="gender">
            <Menu.Item key="male">
              <FormatTranslation id="common:male" />
            </Menu.Item>
            <Menu.Item key="female">
              <FormatTranslation id="common:female" />
            </Menu.Item>
            {/* <Menu.Item key="transgender">
              <FormatTranslation id="common:transgender" />
            </Menu.Item> */}
          </Menu.SubMenu>
        </Menu>
        {/* Select multiple country */}
        <Menu
          mode="inline"
          style={{ borderRight: 0 }}
          multiple={false}
          onSelect={({ key }) => setFilter('country', key)}
          onDeselect={() => setFilter('country', '')}
          selectedKeys={[country]}
          openKeys={selectedMenuKeys}
          onOpenChange={onOpenChange}
        >
          <Menu.SubMenu title={formatMessage('country')} key="country">
            {countries.length > 0
              && countries.map((c) => (
                <Menu.Item key={c.name}>{c.name}</Menu.Item>
              ))}
          </Menu.SubMenu>
        </Menu>
        <Menu
          mode="inline"
          style={{ borderRight: 0 }}
          multiple={false}
          onSelect={({ key }) => setFilter('liveCategoryId', key)}
          onDeselect={() => setFilter('liveCategoryId', '')}
          selectedKeys={[category]}
          openKeys={selectedMenuKeys}
          onOpenChange={onOpenChange}
        >
          <Menu.SubMenu title={formatMessage('livestreamCategory')} key="liveCategoryId">
            {categoryStream.length > 0
              && categoryStream.map((c) => (
                <Menu.Item key={c._id}>{c.name}</Menu.Item>
              ))}
          </Menu.SubMenu>
        </Menu>
      </Drawer>
    </>
  );
}

export default PerformerFilter;
