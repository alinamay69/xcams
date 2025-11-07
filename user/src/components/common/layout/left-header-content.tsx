import { NavBar, NavItem } from '@components/common/base/nav';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import { currentUserSelector } from '@redux/selectors';
import { Button, Dropdown, Menu } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import { SETTING_KEYS } from 'src/constants';

import style from './left-header-content.module.less';

const mapStateToProps = (state) => ({
  loggedIn: state.auth.loggedIn,
  currentUser: currentUserSelector(state),
  streamSettings: state.streaming.settings,
  performerCategories: state.performer.categories
});

const connector = connect(mapStateToProps);

type PropsFromRedux = ConnectedProps<typeof connector>;

function LeftHeaderContent({
  loggedIn,
  currentUser,
  performerCategories = {
    total: 0,
    data: []
  },
  streamSettings
}: PropsFromRedux) {
  const [selectedKey, setSelectedKey] = useState('');
  const path = streamSettings[SETTING_KEYS.OPTION_FOR_GROUP] === 'webrtc' ? 'webrtc/' : '';
  const { data: categories } = performerCategories;
  const router = useRouter();

  const categoryItems = categories.map((category) => ({
    label: (
      <Link
        href={{
          pathname: '/search/models',
          query: {
            category: category.slug
          }
        }}
        as={`/category/${category.slug}`}
      >
        <a>{category.name}</a>
      </Link>
    ),
    key: category._id
  }));

  const CategorySubMenu = (
    <Menu
      mode="inline"
      style={{ display: 'flex', flexWrap: 'wrap' }}
      items={categoryItems}
      onClick={() => setSelectedKey('')}
    />
  );
  const isUserLoginPage = router.pathname === '/auth/login/user';
  const isPerformerLoginPage = router.pathname === '/auth/login/performer';
  return (
    <div className={style['left-header-content']}>
      <NavBar activeKey={selectedKey}>
        <NavItem
          key="home"
          // className="hidden-sm"
          onClick={() => {
            setSelectedKey('home');
          }}
          aria-hidden="true"
        >
          <Link href="/" shallow>
            <a>
              <span className="hidden-lg"><FormatTranslation id="common:home" /></span>
              {/* <HomeOutlined className="visible-lg" /> */}
            </a>
          </Link>
        </NavItem>
        {categories.length > 0 && (
          <Dropdown
            overlay={CategorySubMenu}
            overlayClassName={style['cate-sub-menu-overlay']}
            trigger={['click', 'hover']}
          >
            <NavItem hidden={loggedIn && currentUser && currentUser.isPerformer}>
              <span className="hidden-lg"><FormatTranslation id="common:categories" /></span>
            </NavItem>
          </Dropdown>
        )}
        <NavItem
          key="allModel"
          // className="hidden-sm"
          onClick={() => {
            setSelectedKey('model');
          }}
          aria-hidden="true"
          hidden={loggedIn && currentUser && currentUser.isPerformer}
        >
          <Link href="/performer-category" as="/all-models">
            <a>
              <span className="hidden-lg"><FormatTranslation id="common:allModels" /></span>
              {/* <StarOutlined className="visible-lg" /> */}
            </a>
          </Link>
        </NavItem>
        {loggedIn && currentUser && currentUser.isPerformer && currentUser.verified && (
          <>
            <NavItem
              key="live"
              // className="hidden-sm"
              onClick={() => {
                setSelectedKey('live');
              }}
              aria-hidden="true"
            >
              <Link href="/live">
                <a>
                  <span className="hidden-lg"><FormatTranslation id="common:goLive" /></span>
                  {/* <StreamIcon className="visible-lg" /> */}
                </a>
              </Link>
            </NavItem>
            <NavItem
              key="groupchat"
              // className="hidden-sm"
              onClick={() => {
                setSelectedKey('groupchat');
              }}
              aria-hidden="true"
            >
              <Link href={`/live/${path}groupchat`}>
                <a>
                  <span className="hidden-lg"><FormatTranslation id="common:groupChat" /></span>
                  {/* <UsergroupAddOutlined className="visible-lg" /> */}
                </a>
              </Link>
            </NavItem>
            <NavItem
              key="subscription"
              // className="hidden-sm"
              onClick={() => {
                setSelectedKey('subscription');
              }}
              aria-hidden="true"
            >
              <Link href="/model-subscription">
                <a>
                  <span className="hidden-lg">System subscription</span>
                </a>
              </Link>
            </NavItem>
          </>
        )}
      </NavBar>
      {(isPerformerLoginPage || isUserLoginPage) && (
        <div className={style.registerButtonContainer}>
          {isPerformerLoginPage && (
            <Button
              type="primary"
              className="btn-register-user"
              onClick={() => router.push('/auth/register/user')}
            >
              Register as a User
            </Button>
          )}
          {isUserLoginPage && (
            <Button
              type="primary"
              className="btn-register-user"
              onClick={() => router.push('/auth/register/performer')}
            >
              Register as a Performer
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default connector(LeftHeaderContent);
