/* eslint-disable no-return-assign */
import { SendOutlined, SmileOutlined } from '@ant-design/icons';
import { formatMessage } from '@components/translation/FormatTranslation';
import { sendMessage, sentFileSuccess } from '@redux/message/actions';
import { Input, message } from 'antd';
import React, { PureComponent } from 'react';
import { connect } from 'react-redux';

import style from './Compose.module.less';
// import { ImageMessageUpload } from '@components/messages/uploadPhoto';
// import { authService } from '@services/index';
import Emotions from './emotions';
import AudioMessageUpload from './uploadAudio';

interface IProps {
  sendMessage: Function;
  // sentFileSuccess: Function;
  sendMessageStatus: any;
  conversation: any;
}

class Compose extends PureComponent<IProps> {
  uploadRef: any;

  _input: any;

  constructor(props) {
    super(props);
    this.uploadRef = React.createRef();
  }

  state = { text: '' };

  componentDidMount() {
    if (!this.uploadRef) this.uploadRef = React.createRef();
    if (!this._input) this._input = React.createRef();
  }

  componentDidUpdate(previousProps: IProps) {
    const { sendMessageStatus } = this.props;
    if (sendMessageStatus.success !== previousProps.sendMessageStatus.success) {
      this.setMessage('');
      this._input && this._input.focus();
    }
  }

  setMessage(msg: string) {
    this.setState({ text: msg });
  }

  onKeyDown = (evt) => {
    if (evt.keyCode === 13) {
      this.send();
    }
  };

  onChange = (evt) => {
    this.setState({ text: evt.target.value });
  };

  onEmojiClick = (emojiObject) => {
    const { text } = this.state;
    this.setMessage(text + emojiObject.emoji);
  };

  // onPhotoUploaded = (data: any) => {
  //   const { sentFileSuccess: handleSendFile } = this.props;
  //   if (!data || !data.response) {
  //     return;
  //   }
  //   const imageUrl = (data.response.data && data.response.data.imageUrl) || data.base64;
  //   handleSendFile({ ...data.response.data, ...{ imageUrl } });
  // };

  send() {
    const { text } = this.state;
    if (!text) return;
    const {
      conversation,
      sendMessage: handleSend,
      sendMessageStatus: status
    } = this.props;

    if (!conversation || !conversation._id) {
      console.error('No valid conversationId found!');
      return;
    }
    handleSend({
      conversationId: conversation._id,
      data: {
        text
      }
    });

    if (status.error) {
      message.error(status.error.message);
    }
  }

  render() {
    const { text } = this.state;
    const { sendMessageStatus: status, conversation } = this.props;
    // const uploadHeaders = {
    //   authorization: authService.getToken()
    // };
    if (!this.uploadRef) this.uploadRef = React.createRef();
    if (!this._input) this._input = React.createRef();
    return (
      <div className={style.compose}>
        <Input
          value={text}
          className={style['compose-input']}
          placeholder={formatMessage('typeAMessage')}
          onKeyDown={this.onKeyDown}
          onChange={this.onChange}
          disabled={status.sending || !conversation._id}
          ref={(c) => this._input = c}
        />
        <div className={style['grp-icons']}>
          <SendOutlined onClick={this.send.bind(this)} disabled={status.sending} style={{ fontSize: '25px', marginRight: '10px', color: '#ff0066' }} />
          <div className={style['grp-emotions']}>
            {/* <img src="/emotion-ico.png" width="25px" alt="" /> */}
            <SmileOutlined className={style['emoji-icon']} />
            <Emotions onEmojiClick={this.onEmojiClick.bind(this)} />
          </div>
          <AudioMessageUpload conversation={conversation} receiver={conversation?.recipientInfo} />
        </div>

        {/* <div className={style['grp-icons']}>
          <div className={style['grp-file-icon']}>
            <ImageMessageUpload
              headers={uploadHeaders}
              uploadUrl={messageService.getMessageUploadUrl()}
              onUploaded={this.onPhotoUploaded}
              options={{ fieldName: 'message-photo' }}
              messageData={{
                text: 'sent a photo',
                conversationId: conversation && conversation._id,
                recipientId: conversation && conversation.recipientInfo && conversation.recipientInfo._id,
                recipientType: currentUser && currentUser._id ? 'performer' : 'user'
              }}
            />
          </div>
        </div> */}
      </div>
    );
  }
}

const mapStates = (state: any) => ({
  sendMessageStatus: state.message.sendMessage,
  currentUser: state.user.current
});

const mapDispatch = { sendMessage, sentFileSuccess };
export default connect(mapStates, mapDispatch)(Compose);
