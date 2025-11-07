import { InfoCircleOutlined } from '@ant-design/icons';
import { settingService } from '@services/setting.service';
import { telegramService } from '@services/telegram.service';
import {
  Button, Descriptions, Form, Input, message, Modal, Select
} from 'antd';
import React, { useEffect, useState } from 'react';
import { IChannel } from 'src/interfaces';

const { Option } = Select;

interface IProps {
  channel: IChannel;
  onFinish(data: any): Function;
  loading: boolean;
}

function ChannelForm({ channel, onFinish, loading }: IProps) {
  const [form] = Form.useForm();

  const [openChannelInfo, setOpenChannelInfo] = useState(false);
  const [botUsername, setbotUsername] = useState('');
  const [updates, setUpdates] = useState<any>([]);

  const getUpdate = async () => {
    try {
      const resp = await telegramService.getUpdate();
      setUpdates(resp.data);
      setOpenChannelInfo(true);
    } catch (e) {
      message.error('Failed!');
    }
  };

  const getSettingKeys = async () => {
    const metaSettings = await settingService.valueByKeys([
      'telegramBotUsername'
    ]);
    setbotUsername(metaSettings.data.telegramBotUsername);
  };

  useEffect(() => {
    if (!channel) {
      form.setFieldsValue({
        channelName: '',
        chatId: '',
        status: ''
      });
    }
    form.setFieldsValue(channel);
  }, [channel]);

  useEffect(() => {
    getSettingKeys();
  }, []);
  return (
    <>
      <Form
        onFinish={onFinish}
        form={form}
        layout="vertical"
        initialValues={
        channel
          ? {
            channelName: channel.channelName,
            status: channel.status,
            chatId: channel.chatId
          } : {}
      }
      >
        <Form.Item
          label="Channel Name"
          name="channelName"
          rules={[{ required: true, message: 'Please input your name!' }]}
        >
          <Input placeholder="Your channel name" />
        </Form.Item>

        <Form.Item
          label="Status"
          name="status"
          rules={[{ required: true, message: 'Please select your status!' }]}
        >
          <Select placeholder="Select a status">
            <Option value="active">Active</Option>
            <Option value="inactive">Inactive</Option>
          </Select>
        </Form.Item>
        <Form.Item
          label="Chat ID"
          name="chatId"
        >
          <Input placeholder="Your chat ID" />
        </Form.Item>

        <Form.Item>
          Please invite our bot to your channel @
          {botUsername}
          If you do not know your channel id, click here to get information
          <Button style={{ margin: '5px' }} type="dashed" onClick={() => getUpdate()}><InfoCircleOutlined /></Button>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Submit
          </Button>
        </Form.Item>
      </Form>
      <Modal
        visible={openChannelInfo}
        footer={false}
        onCancel={() => setOpenChannelInfo(false)}
        title="Channel info"
        width={900}
      >
        {updates.map((item) => {
          if (item.my_chat_member) {
            return (
              <div>
                <Descriptions title="New chat" layout="vertical">
                  <Descriptions.Item label="Channel ID">
                    {item.my_chat_member.chat.id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Title">
                    {item.my_chat_member.chat.title}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            );
          } if (item.channel_post) {
            return (
              <div>
                <Descriptions title="New Message" layout="vertical">
                  <Descriptions.Item label="Channel ID">
                    {item.channel_post.chat.id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Title">
                    {item.channel_post.chat.title}
                  </Descriptions.Item>
                  <Descriptions.Item label="Text">
                    {item.channel_post.text}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            );
          }
          return null;
        })}
      </Modal>
    </>
  );
}

export default ChannelForm;
