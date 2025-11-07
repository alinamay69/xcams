import { formatDate } from '@lib/date';
import { getResponseError } from '@lib/utils';
import {
  Button,
  Checkbox, Image, message, Table, Tabs
} from 'antd';
import dynamic from 'next/dynamic';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { ICountry } from 'src/interfaces';
import { performerService } from 'src/services';

import style from './index.module.less';

interface IProps {
  countries: ICountry[]
}

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function PerformerGeoBlockPage({
  countries
}: IProps) {
  const [blockedCountries, setBlockedCountries] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const blockedCountriesRef = useRef(blockedCountries);
  const { t } = useTranslation();

  const search = async () => {
    try {
      setIsLoading(true);
      const resp = await performerService.getBlockedList();
      setBlockedCountries(resp.data.countries || []);
      setBlockedUsers(resp.data.usersInfo || []);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error || `${t('common:errCommon')}!`));
    } finally {
      setIsLoading(false);
    }
  };

  const blockCountry = async (val) => {
    try {
      await performerService.geoBlock({ countries: val });
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error || t('common:errSomething'));
    } finally {
      setIsBlocking(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  useEffect(() => {
    if (isBlocking && blockedCountries !== blockedCountriesRef.current) {
      blockCountry(blockedCountries);
    }
  }, [blockedCountries]);

  const handleBlockCountry = (code, event) => {
    setIsBlocking(true);
    if (event.target && event.target.checked) {
      // performerService.geoBlock({ countries: blockedCountries });
      setBlockedCountries([...blockedCountries, code]);
    } else {
      setBlockedCountries(blockedCountries.filter((c) => code !== c));
    }
  };

  const unblockUser = async (userId) => {
    if (!window.confirm(`${t('common:wrnAreYouSure')}?`)) return;
    try {
      await performerService.removeBlockedUser(userId);

      const index = blockedUsers.findIndex((u) => u._id === userId);
      blockedUsers.splice(index, 1);
      setBlockedUsers([
        ...blockedUsers
      ]);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(error || t('common:errSomething'));
    }
  };
  const countriesColumns = [
    {
      title: t('common:country'),
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: t('common:countryCode'),
      dataIndex: 'code',
      key: 'code'
    },
    {
      title: t('common:flag'),
      dataIndex: 'flag',
      key: 'flag',
      render: (flag) => <img src={flag} width="50px" alt="" />
    },
    {
      title: '#',
      dataIndex: 'code',
      key: 'check',
      render: (code) => (
        <Checkbox
          disabled={isBlocking}
          defaultChecked={!!(blockedCountries.length > 0 && blockedCountries.find((c) => c === code))}
          onChange={handleBlockCountry.bind(this, code)}
        />
      )
    }
  ];

  const usersColumns = [
    {
      title: '# ',
      key: 'avatar',
      render: (record) => (
        record.enableGhostMode
          ? <Image src="/no-avatar.png" alt="avatar" width={30} height={30} />
          : <Image src={record?.avatar || '/default-user-icon.png'} width="50px" alt="" />
      )
    },
    {
      title: t('common:name'),
      dataIndex: 'displayName',
      key: 'displayName'
    },
    {
      title: 'Updated At',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (updated: Date) => <span>{formatDate(updated, 'MM-DD-YYYY HH:mm')}</span>
    },
    {
      title: '#',
      dataIndex: '_id',
      key: 'check',
      render: (id) => <div><Button onClick={() => unblockUser(id)}>{t('common:unblock')}</Button></div>
    }
  ];

  return (
    <div className={style['geo-blocking-page']}>
      <PageTitle title={t('common:blocking')} />
      <PageHeader title={t('common:blocking')} />
      <Tabs defaultActiveKey="geo-block">
        <Tabs.TabPane tab={t('common:geoBlocking')} key="geo-block">
          <div>
            {countries && countries.length > 0 && !isLoading ? (
              <Table
                pagination={false}
                dataSource={countries.map((c, index) => ({ ...c, key: `key-country-${index}` }))}
                columns={countriesColumns}
              />
            ) : <p className={style['text-center']}>{`${t('common:loading')}...`}</p>}
          </div>
        </Tabs.TabPane>
        <Tabs.TabPane tab={t('common:blackListedUsers')} key="user-block">
          <div>
            {!isLoading ? (
              <Table
                pagination={false}
                dataSource={blockedUsers.map((c, index) => ({ ...c, key: `key-country-${index}` }))}
                columns={usersColumns}
              />
            ) : <p className={style['text-center']}>{`${t('common:loading')}...`}</p>}
          </div>
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}

PerformerGeoBlockPage.authenticate = true;
PerformerGeoBlockPage.layout = 'primary';

const mapStateToProps = (state) => ({ countries: state.settings.countries });
export default connect(mapStateToProps)(PerformerGeoBlockPage);
