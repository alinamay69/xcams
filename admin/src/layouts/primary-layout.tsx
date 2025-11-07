import {
  AliwangwangOutlined,
  BankFilled,
  BankOutlined,
  CameraOutlined,
  ContainerOutlined,
  DollarOutlined,
  FileImageOutlined,
  FlagOutlined,
  HeartOutlined,
  MailOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  OrderedListOutlined,
  PieChartOutlined,
  PlaySquareOutlined,
  ProfileOutlined,
  SkinOutlined,
  TeamOutlined,
  UserOutlined,
  VideoCameraOutlined,
  WalletOutlined,
  WomanOutlined
} from '@ant-design/icons';
import Loader from '@components/common/base/loader';
import Header from '@components/common/layout/header';
import Sider from '@components/common/layout/sider';
import { PRIVILEGES } from '@lib/utils';
import { BackTop, Layout } from 'antd';
import { enquireScreen, unenquireScreen } from 'enquire-js';
import { Router } from 'next/router';
import {
  useEffect, useRef, useState
} from 'react';
import { connect, useSelector } from 'react-redux';
import { IUIConfig } from 'src/interfaces/ui-config';
import { loadUIValue, updateUIValue } from 'src/redux/ui/actions';

import style from './primary-layout.module.less';

interface IPrimaryLayout {
  children: any;
  config: IUIConfig;
  updateUIHandler: Function;
  loadUIHandler: Function;
  ui: any;
}

function PrimaryLayout({
  children,
  updateUIHandler,
  loadUIHandler,
  ui
}: IPrimaryLayout) {
  const [isMobile, setIsMobile] = useState(false);
  const [routerChange, setRouterChange] = useState(false);
  const [collapsed, setCollapsed] = useState(ui.collapsed);

  const privileges = useSelector((state: any) => state.auth.privileges);
  const currentUser = useSelector((state: any) => state.user.current);

  const enquireHandler = useRef(null);

  const handleStateChange = () => {
    Router.events.on('routeChangeStart', async () => setRouterChange(true));
    Router.events.on('routeChangeComplete', async () => setRouterChange(false));
  };

  const onThemeChange = (theme: string) => {
    updateUIHandler({ theme });
  };

  const onCollapseChange = (c) => {
    setCollapsed(c);
    updateUIHandler({ collapsed: c });
  };

  useEffect(() => {
    loadUIHandler();
    enquireHandler.current = enquireScreen((mobile) => {
      if (isMobile !== mobile) {
        setIsMobile(mobile);

        if (mobile) {
          setCollapsed(true);
        }
      }
    });

    handleStateChange();

    return () => {
      unenquireScreen(enquireHandler.current);
    };
  }, []);

  const {
    fixedHeader, logo, siteName, theme
  } = ui;
  const headerProps = {
    collapsed,
    theme,
    onCollapseChange
  };
  let sliderMenus = [
    {
      key: PRIVILEGES.DASHBOARD,
      label: 'Dashboard',
      icon: <PieChartOutlined />,
      children: [
        {
          key: 'stats',
          label: 'Statistic',
          route: '/dashboard'
        }
      ]
    },
    {
      key: PRIVILEGES.POSTS,
      label: 'Static Pages',
      icon: <ContainerOutlined />,
      children: [
        {
          key: 'post-page-listing',
          label: 'Page',
          route: '/posts?type=page'
        },
        {
          key: 'page-create',
          label: 'Create page',
          route: '/posts/create?type=page'
        }
      ]
    },
    {
      key: PRIVILEGES.MENU,
      label: 'FE Menu',
      icon: <MenuOutlined />,
      children: [
        {
          key: 'menu-listing',
          label: 'Existing menu options',
          route: '/menu'
        },
        {
          label: 'Create',
          key: 'create-menu',
          route: '/menu/create'
        }
      ]
    },
    {
      key: PRIVILEGES.BANNERS,
      label: 'Banners',
      icon: <FileImageOutlined />,
      children: [
        {
          key: 'banner-listing',
          label: 'Existing Banners',
          route: '/banner'
        },
        {
          label: 'Upload',
          key: 'upload-banner',
          route: '/banner/upload'
        }
      ]
    },
    {
      key: PRIVILEGES.EMAIL_TEMPLATES,
      label: 'Email Templates',
      icon: <MailOutlined />,
      children: [
        {
          key: 'email-listing',
          label: 'List',
          route: '/email-templates'
        }
      ]
    },
    {
      key: PRIVILEGES.STREAM_CATEGORIES,
      label: 'Stream Categories',
      icon: <FlagOutlined />,
      children: [
        {
          key: 'stream-category-listing',
          label: 'Listing',
          route: '/streams/categories'
        },
        {
          key: 'create-stream-category',
          label: 'Create Stream Category',
          route: '/streams/categories/create'
        }
      ]
    },
    {
      key: PRIVILEGES.REPORT_CONTENT,
      label: 'Report Content',
      icon: <FlagOutlined />,
      children: [
        {
          key: 'list-of-reports',
          label: 'Listing',
          route: '/report-content'
        },
        {
          label: 'Create Report Category',
          key: 'create-report-category',
          route: '/report-content/create-report-category'
        },
        {
          label: 'List Report Category',
          key: 'list-report-category',
          route: '/report-content/list-report-category'
        }
      ]
    },
    {
      key: PRIVILEGES.STUDIOS,
      label: 'Studios',
      icon: <WalletOutlined />,
      children: [
        {
          label: 'List Studios',
          key: 'studios-listing',
          route: '/studios'
        },
        {
          label: 'Pending Studios',
          key: 'pending-studios',
          route: '/studios?status=pending'
        },
        {
          label: 'Create',
          key: 'studios-create',
          route: '/studios/create'
        }
      ]
    },
    {
      key: PRIVILEGES.USERS,
      label: 'Users',
      icon: <UserOutlined />,
      children: [
        {
          label: 'User list',
          key: 'users-listing',
          route: '/users'
        },
        {
          label: 'Create',
          key: 'users-create',
          route: '/users/create'
        }
      ]
    },
    {
      key: PRIVILEGES.PERFORMERS,
      label: 'Performers',
      icon: <WomanOutlined />,
      children: [
        {
          label: 'Current categories',
          key: 'performer-categories',
          route: '/performer/category'
        },
        {
          label: 'All Performers',
          key: 'performers-listing',
          route: '/performer'
        },
        {
          label: 'Online Performers',
          key: 'online-performers',
          route: '/performer/online'
        },
        {
          label: 'Pending Performers',
          key: 'pending-performers',
          route: '/performer?status=pending'
        },
        {
          label: 'Create New',
          key: 'create-performers',
          route: '/performer/create'
        }
      ]
    },
    {
      key: PRIVILEGES.SUB_ADMINS,
      label: 'Sub Admins',
      icon: <TeamOutlined />,
      children: [
        {
          label: 'Current Sub Admins',
          key: 'sub-admin-listing',
          route: '/sub-admins'
        },
        {
          label: 'New Sub Admin',
          key: 'create-sub-admin',
          route: '/sub-admins/create'
        }
      ]
    },
    {
      key: PRIVILEGES.PHOTOS,
      label: 'Photos',
      icon: <CameraOutlined />,
      children: [
        {
          key: 'photo-listing',
          label: 'Photos',
          route: '/photos'
        },
        {
          label: 'Upload',
          key: 'upload-photo',
          route: '/photos/upload'
        },
        {
          label: 'Bulk Upload',
          key: 'bulk-upload-photo',
          route: '/photos/bulk-upload'
        },
        {
          key: 'gallery-listing',
          label: 'Existing galleries',
          route: '/gallery'
        },
        {
          label: 'Create galleries',
          key: 'create-galleries',
          route: '/gallery/create'
        }
      ]
    },
    {
      key: PRIVILEGES.PRODUCTS,
      label: 'Products',
      icon: <SkinOutlined />,
      children: [
        {
          key: 'product-listing',
          label: 'Inventory',
          route: '/product'
        },
        {
          label: 'Create',
          key: 'create-product',
          route: '/product/create'
        }
      ]
    },
    {
      key: PRIVILEGES.VIDEOS,
      label: 'Videos',
      icon: <VideoCameraOutlined />,
      children: [
        {
          key: 'video-listing',
          label: 'Existing videos',
          route: '/video'
        },
        {
          key: 'video-upload',
          label: 'Upload',
          route: '/video/upload'
        }
      ]
    },
    {
      key: PRIVILEGES.TOKEN_PACKAGES,
      label: 'Token Packages',
      icon: <BankOutlined />,
      children: [
        {
          key: 'token-listing',
          label: 'Token Packages',
          route: '/token-package'
        },
        {
          key: 'create-token',
          label: 'Create',
          route: '/token-package/create'
        }
      ]
    },
    {
      key: PRIVILEGES.EARNINGS,
      label: 'Earnings log',
      icon: <DollarOutlined />,
      children: [
        {
          key: 'earning-listing-performer',
          label: 'Performer Earnings',
          route: '/earning/performers'
        },
        {
          key: 'earning-listing-studio',
          label: 'Studio Earnings',
          route: '/earning/studios'
        }
      ]
    },
    {
      key: PRIVILEGES.I18N,
      label: 'Multilingual',
      icon: <ProfileOutlined />,
      children: [
        {
          label: 'List text',
          key: 'i18n-listing',
          route: '/i18n'
        },
        {
          label: 'New text',
          key: 'create-i18n',
          route: '/i18n/create'
        },
        {
          label: 'Import text',
          key: 'import-i18n',
          route: '/i18n/import'
        }
      ]
    },
    {
      key: PRIVILEGES.PAYMENTS,
      label: 'Payments',
      icon: <DollarOutlined />,
      children: [
        {
          key: 'payments-listing',
          label: 'Payments',
          icon: <DollarOutlined />,
          route: '/payment'
        },
        {
          key: 'payment-information',
          label: 'Payment Informations',
          icon: <BankFilled />,
          route: '/payment-information'
        }
      ]
    },
    {
      key: PRIVILEGES.ORDER,
      label: 'Order history',
      icon: <OrderedListOutlined />,
      children: [
        {
          key: 'order-listing',
          label: 'Orders Managment',
          route: '/order'
        }
      ]
    },
    {
      key: PRIVILEGES.PAYOUT_REQUESTS,
      label: 'Payout requests',
      icon: <MenuUnfoldOutlined />,
      children: [
        {
          key: 'payout-listing-performer',
          label: 'Performer Requests',
          route: '/payout-request'
        },
        {
          key: 'payout-listing-studio',
          label: 'Studio Requests',
          route: '/payout-request/studios'
        }
      ]
    },
    {
      key: PRIVILEGES.REELS,
      label: 'Reels',
      icon: <PlaySquareOutlined />,
      children: [
        {
          key: 'reels-listing',
          label: 'All Reels',
          route: '/reels'
        },
        {
          key: 'reels-upload',
          label: 'Upload new',
          route: '/reels/upload'
        }
      ]
    },
    // {
    //   id: 'refund',
    //   name: 'Refund requests',
    //   icon: <ExclamationOutlined />,
    //   children: [
    //     {
    //       id: 'refund-listing',
    //       name: 'Refund Request Managment',
    //       route: '/refund-request'
    //     }
    //   ]
    // },
    {
      key: PRIVILEGES.SNAPCHAT_SUBSCRIPTION,
      label: 'Snapchat Subscriptions',
      icon: <AliwangwangOutlined />,
      children: [
        {
          label: 'Snapchat Subscription History',
          key: 'snap-sub-listing',
          route: '/snapchat-subscription'
        }
      ]
    },
    {
      key: PRIVILEGES.SUBSCRIPTION,
      label: 'Subscriptions',
      icon: <HeartOutlined />,
      children: [
        {
          label: 'Subscription History',
          key: 'sub-listing',
          route: '/subscription'
        },
        {
          label: 'New Subscription',
          key: 'create-subscription',
          route: '/subscription/create'
        }
      ]
    },
    {
      key: PRIVILEGES.SETTINGS,
      label: 'Settings',
      icon: <PieChartOutlined />,
      children: [
        {
          key: 'system-settings',
          route: '/settings',
          as: '/settings',
          label: 'System settings'
        },
        {
          label: 'Account settings',
          key: 'account-settings',
          route: '/account/settings'
        }
        // {
        //   label: 'Translate Settings',
        //   key: 'system-settings-translate',
        //   route: '/settings/translation'
        // }
      ]
    }
  ];
  if (currentUser?.roles?.includes('sub_admin')) {
    sliderMenus = sliderMenus.filter((menu) => privileges.includes(menu.key));
  }
  const siderProps = {
    collapsed,
    isMobile,
    logo,
    siteName,
    theme,
    menus: sliderMenus,
    onCollapseChange,
    onThemeChange
  };
  return (
    <Layout>
      <Sider {...siderProps} />
      <div className={style.container} style={{ paddingTop: fixedHeader ? 72 : 0 }} id="primaryLayout">
        <Header {...headerProps} />
        <Layout.Content className={style.content} style={{ position: 'relative' }}>
          {routerChange && <Loader spinning />}
          {/* <Bread routeList={newRouteList} /> */}
          {children}
        </Layout.Content>
        <BackTop className={style.backTop} target={() => document.querySelector('#primaryLayout') as any} />
      </div>
    </Layout>
  );
}

const mapStateToProps = (state: any) => ({
  ui: state.ui
});
const mapDispatchToProps = {
  updateUIHandler: updateUIValue,
  loadUIHandler: loadUIValue
};

export default connect(mapStateToProps, mapDispatchToProps)(PrimaryLayout);
