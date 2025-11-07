/* eslint-disable react/no-unstable-nested-components */
import {
  Button,
  Form, Input, Modal,
  Space
} from 'antd';
import { useState } from 'react';
import { connect } from 'react-redux';
import { PublishingMethod } from 'src/interfaces';

const { Item } = Form;

interface P {
  streamId: string;
  loading: boolean;
  publishWithWebRTC: () => void;
  publishWithRTMP: () => void;
  method: PublishingMethod;
  appName: string;
  publisherURL: string;
  setCategory?: () => void;
}

function Publishing({
  streamId = '',
  appName = 'LiveApp',
  publishWithWebRTC,
  publishWithRTMP,
  loading,
  method,
  publisherURL = 'streaming.domain.com',
  setCategory = null
}: P) {
  const [form] = Form.useForm();
  const [visible, setVisisble] = useState(false);
  const showRTMPServer = (value: boolean) => {
    setVisisble(value);
  };

  function Content() {
    return (
      <Form form={form}>
        <Item label="Server">
          <Input value={`rtmp://${publisherURL}/${appName}/`} />
        </Item>
        <Item label="Stream Key">
          <Input value={streamId} />
        </Item>
      </Form>
    );
  }
  return (
    <>
      <Space>
        <Button
          disabled={loading || method === 'WebRTC'}
          type="primary"
          block
          onClick={() => {
            showRTMPServer(true);
            publishWithRTMP();
            setCategory();
          }}
        >
          Start Streaming with OBS
        </Button>
        <Button
          disabled={loading || method === 'RTMP'}
          type="primary"
          block
          onClick={() => {
            publishWithWebRTC();
            setCategory();
          }}
        >
          Start Streaming
        </Button>
      </Space>
      <Modal
        centered
        width={765}
        closable
        title="RTMP Endpoint"
        visible={visible}
        onCancel={() => showRTMPServer(false)}
        footer={<Button onClick={() => showRTMPServer(false)}>Close</Button>}
      >
        <Content />
      </Modal>
    </>
  );
}

const mapStateToProps = (state) => ({
  appName: state.streaming.settings.AntMediaAppname,
  publisherURL: state.streaming.settings.publisherURL
});
export default connect(mapStateToProps)(Publishing);
