import PageHeader from '@components/common/layout/page-header';
import PageTitle from '@components/common/page-title';
import ChannelForm from '@components/telegram/channel/channel-form';
import ChannelListingTable from '@components/telegram/channel/channel-table-list';
import TelegramSettingForm from '@components/telegram/telegram-setting-form';
import { getResponseError, getSearchData } from '@lib/utils';
import { updatePerformerProfile } from '@redux/performer/actions';
import { telegramService } from '@services/telegram.service';
import {
  Button, message, Modal, Tabs
} from 'antd';
import { useEffect, useState } from 'react';
import {
  useDispatch, useSelector
} from 'react-redux';

import s from './index.module.less';

function TelegramPage() {
  const dispatch = useDispatch();
  const [action, setAction] = useState('general');
  const [onSubmit, setOnSubmit] = useState(false);
  const performer = useSelector((state: any) => state.performer.current);
  const updating = useSelector((state: any) => state.performer.updating);
  const [channelList, setChannelList] = useState([]);
  const [searching, setSearch] = useState(true);
  const [totalChannel, setTotalChannel] = useState(0);
  const [openChannelPopup, setOpenChannelPopup] = useState(false);
  const [channel, setChannel] = useState(null);
  const [query, setQuery] = useState({
    toDate: null,
    fromDate: null,
    limit: 5,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc'
  });
  const onFinish = (data: any) => {
    dispatch(updatePerformerProfile({ ...performer, ...data }));
  };

  const onTabsChange = (key: string) => {
    setAction(key);
  };

  const onChange = (pagination, filters, sorter) => {
    const oldState = { ...query };
    setQuery(getSearchData(pagination, filters, sorter, oldState));
  };

  // CHANNEL
  const getAllChannels = async () => {
    try {
      const resp = await telegramService.getAllChannel();
      setChannelList(resp.data);
      setSearch(false);
      setTotalChannel(resp.data.length);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const handleCreateChannel = async (data) => {
    try {
      setOnSubmit(true);
      await telegramService.createChannel(data);
      message.success('Create channel success.');
      setOpenChannelPopup(false);
      getAllChannels();
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setOnSubmit(false);
    }
  };

  const updateChannel = async (data) => {
    try {
      setOnSubmit(true);
      await telegramService.updateChannel(data, channel._id);
      message.success('Update channel success.');
      setOpenChannelPopup(false);
      getAllChannels();
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setOnSubmit(false);
    }
  };

  const handleUpdateChannel = async (id) => {
    try {
      const resp = await telegramService.findChannelById(id);
      setChannel(resp.data);
      setOpenChannelPopup(true);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const handleDeleteChannel = async (id) => {
    if (!window.confirm('Are you sure you want to delete this channel?')) {
      return;
    }
    try {
      await telegramService.deleteChannel(id);
      message.success('Delete success!');
      getAllChannels();
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const sendTestMessage = async (id) => {
    try {
      await telegramService.sendTestMessage(id);
      message.success('Success!');
    } catch (e) {
      message.error('ChannelID incorrect or the bot is not in the channel!');
    }
  };

  // const formatDateTime = (d) => {
  //   const timestamp = d;
  //   const date = new Date(timestamp * 1000);
  //   return date;
  // };

  useEffect(() => {
    if (action === 'channel') {
      getAllChannels();
    }
  }, [action]);

  return (
    <div className={s['telegram-page']}>
      <PageTitle title="Telegram settings" />
      <PageHeader title="Telegram settings" />
      <Tabs
        defaultActiveKey={action}
        onChange={onTabsChange.bind(this)}
        style={{ padding: '0 24px' }}
        size="large"
      >
        <Tabs.TabPane tab="Telegram information" key="general">
          <TelegramSettingForm
            {...performer}
            onFinish={onFinish.bind(this)}
            loading={updating}
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Channel" key="channel">
          <Button style={{ margin: '5px' }} type="primary" onClick={() => { setOpenChannelPopup(true); setChannel(null); }}>Create a channel</Button>
          <ChannelListingTable
            channels={channelList}
            searching={searching}
            total={totalChannel}
            handleUpdate={(id) => handleUpdateChannel(id)}
            handleDelete={(id) => handleDeleteChannel(id)}
            sendTestMessage={(id) => sendTestMessage(id)}
            pageSize={query.limit}
            onChange={onChange.bind(this)}
          />
          <Modal
            visible={openChannelPopup}
            footer={false}
            onCancel={() => setOpenChannelPopup(false)}
            title={channel ? 'Update channel' : 'Create channel'}
          >
            <ChannelForm loading={onSubmit} channel={channel} onFinish={channel ? updateChannel.bind(this) : handleCreateChannel.bind(this)} />
          </Modal>
        </Tabs.TabPane>
      </Tabs>
    </div>

  );
}

TelegramPage.authenticate = true;
TelegramPage.layout = 'primary';

export default TelegramPage;
