import { FormatTranslation } from '@components/translation/FormatTranslation';
import { generateUuid } from '@lib/string';
import { settingService } from '@services/setting.service';
import { Divider, Layout } from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { IUIConfig } from 'src/interfaces';

import style from './footer.module.less';

const ChangeLanguageDropdown = dynamic(() => import('../change-language-dropdown'), { ssr: false });

interface IProps {
  ui: IUIConfig;
}
function Footer({
  ui
}: IProps) {
  const [footerContent, setFooterContent] = useState('');

  const loadSettings = async () => {
    const res = await settingService.valueByKeys(['footerContent']);
    setFooterContent(res.data.footerContent);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const renderMenu = () => {
    const { menus = [] } = ui;

    const data = [];
    if (menus.length) {
      menus.forEach((menu) => {
        const {
          path, isOpenNewTab, internal, title
        } = menu;
        const href = path || '/';
        const key = generateUuid();
        if (internal) {
          data.push(
            <Link key={key} href={href}>
              <a className="mr-8">{title}</a>
            </Link>
          );
        } else {
          data.push(
            <a
              href={href}
              key={key}
              className="mr-8"
              target={isOpenNewTab ? '_blank' : ''}
              rel="noreferrer"
            >
              {menu.title}
            </a>
          );
        }
      });
    }
    return data;
  };

  const { siteName } = ui;
  return (
    <Layout.Footer className={style['main-footer']} id="layoutFooter">
      <div className={style['footer-custom']}>
        <Divider />
        <Link href="/faq"><a className="mr-8">FAQ</a></Link>
        <Link href="/support"><a className="mr-8">HELP</a></Link>

        {renderMenu()}
        {footerContent ? (
          <div className="sun-editor-editable" dangerouslySetInnerHTML={{ __html: footerContent }} />
        ) : (
          <p>
            ©
            {' '}
            <FormatTranslation id="common:copyright" />
            {' '}
            {siteName || ''}
            {' '}
            {new Date().getFullYear()}
            .
            {' '}
            <FormatTranslation id="common:allRights" />
            {' '}
            <FormatTranslation id="common:reserved" />
          </p>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          margin: '0 auto',
          marginBottom: '10px',
          width: 120
        }}
      >
        <ChangeLanguageDropdown />
      </div>
    </Layout.Footer>
  );
}
const mapStateToProps = (state: any) => ({
  ui: { ...state.ui }
});
const mapDispatch = {};
export default connect(mapStateToProps, mapDispatch)(Footer);
