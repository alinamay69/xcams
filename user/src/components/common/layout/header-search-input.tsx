import {
  CloseOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { formatMessage } from '@components/translation/FormatTranslation';
import { Input } from 'antd';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { useState } from 'react';

import s from './header-search-input.module.less';

function HeaderSearchInput() {
  const [showSearch, setShowSearch] = useState(false);
  const router = useRouter();

  const search = (key: string) => {
    router.push({ pathname: '/', query: { q: key } }, `/?q=${key}`);
  };

  const onSearchPerformer = (key: string) => {
    search(key);
  };

  const onPressEnter = (event) => {
    const target = event.currentTarget as HTMLInputElement;
    const key = target.value;
    search(key);
  };

  return (
    <>
      <div
        className={showSearch ? 'search-icon active' : 'search-icon'}
        aria-hidden
        onClick={() => setShowSearch(!showSearch)}
      >
        {showSearch ? <CloseOutlined /> : <SearchOutlined />}
      </div>
      <div className={classNames(s['search-bar'], !showSearch ? 'hide' : '')}>
        <Input.Search
          placeholder={formatMessage('enterKeyword')}
          loading={false}
          allowClear
          enterButton
          onPressEnter={onPressEnter}
          onSearch={onSearchPerformer}
        />
      </div>

    </>
  );
}

export default HeaderSearchInput;
