import { Tabs } from 'antd';

import style from './TopNavbar.module.less';

export default function TopNavbar() {
  return (
    <div className={style['top-navbar']}>
      {/* <DesktopOutlined /> */}
      <Tabs defaultActiveKey="1" size="middle" editable-card>
        <Tabs.TabPane tab="Following" key="1" />
        <Tabs.TabPane tab="For you" key="2" />
      </Tabs>
      {/* <SearchOutlined /> */}
    </div>
  );
}
