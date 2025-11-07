import {
  PlusOutlined,
  YoutubeOutlined
} from '@ant-design/icons';
import { getConversations } from '@redux/message/actions';
import { getPerformerCategories } from '@redux/performer/actions';
import { currentUserSelector } from '@redux/selectors';
import { getCountries } from '@redux/settings/actions';
import {
  Button,
  Dropdown,
  Layout,
  Menu,
  Tooltip
} from 'antd';
import Link from 'next/link';
import { useEffect } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import style from './header.module.less';
import HeaderSearchInput from './header-search-input';
import LeftHeaderContent from './left-header-content';
import RightHeaderContent from './right-header-content';

const mapStates = (state: any) => ({
  logo: state.ui.logo,
  currentUser: currentUserSelector(state)
});

const mapDispatch = {
  dispatchGetCountries: getCountries,
  dispatchGetCategories: getPerformerCategories,
  getConversationsHandler: getConversations
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function Header({
  logo,
  dispatchGetCountries,
  dispatchGetCategories,
  currentUser
}: PropsFromRedux) {
  useEffect(() => {
    // TODO - move to somewhere else?
    dispatchGetCountries();

    dispatchGetCategories({ limit: 999 });

    // TODO - check this function getStudioStats: dispatchGetStudioStats
  }, []);

  const upLoadMenu = ([
    {
      key: 'addStory',
      label: (
        <a href="/account/performer/story/create">Add Story</a>
      )
    },
    {
      key: 'uploadVideo',
      label: (
        <a href="/account/performer/videos/add">Upload Video</a>
      )
    },
    {
      key: 'uploadPicture',
      label: (
        <a href="/account/performer/photos/add">Upload Picture</a>
      )
    },
    {
      key: 'uploadGallery',
      label: (
        <a href="/account/performer/galleries/add">Upload Gallery</a>
      )
    },
    {
      key: 'uploadProduct',
      label: (
        <a href="/account/performer/products/add">Upload Product</a>
      )
    },
    {
      key: 'addReel',
      label: (
        <a href="/account/performer/my-reels/upload">Add Reels</a>
      )
    }
  ]);

  return (
    <Layout.Header className={`${style.header}`} id={`${style.layoutHeader}`}>
      <div className="left-container">
        <a className="header-logo" href="/">
          {logo && (
          <img
            src={logo || '/xcam-logo-white.png'}
            alt="logo"
          />
          )}
        </a>
        <div className="menu-left-header">
          <LeftHeaderContent />
        </div>
      </div>
      <div className={`${style['right-container']}`}>
        <div className={`${style['reel-container']}`}>
          <Link href="/reels">
            <Tooltip title="Reels" placement="bottom">
              <YoutubeOutlined />
            </Tooltip>
          </Link>
        </div>
        <HeaderSearchInput />
        {currentUser?.isPerformer && (
          <Dropdown
            overlay={(
              <Menu items={upLoadMenu} />
            )}
          >
            <Button>
              <PlusOutlined style={{ color: '#ff0066' }} />
            </Button>
          </Dropdown>
        )}

        <RightHeaderContent />
      </div>
    </Layout.Header>
  );
}

export default connector(Header);
