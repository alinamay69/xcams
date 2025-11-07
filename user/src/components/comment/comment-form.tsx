import {
  SendOutlined
} from '@ant-design/icons';
// import Emotions from '@components/messages/emotions';
import {
  Button, Form, Input
} from 'antd';
// import { FormInstance } from 'antd/lib/form';
import { createRef, PureComponent } from 'react';
import { IUser } from 'src/interfaces';

import { ICreateComment } from '../../interfaces/comment';
import s from './comment-form.module.less';

interface IProps {
  objectId: string;
  objectType: string;
  onSubmit: Function;
  creator: IUser;
  requesting: boolean;
}

const { TextArea } = Input;

export class CommentForm extends PureComponent<IProps> {
  formRef: any;

  // state = {
  //   text: ''
  // };

  onFinish(values: ICreateComment) {
    const {
      onSubmit: handleComment, objectId, objectType, creator
    } = this.props;
    if (!creator._id) return;
    const data = values;
    if (!data.content || !data.content.trim()) {
      return;
    }
    data.objectId = objectId;
    data.objectType = objectType || 'video';
    this.formRef.current.resetFields();
    handleComment(data);
  }

  // async onEmojiClick(emoji) {
  //   const { text } = this.state;
  //   const { creator } = this.props;
  //   if (!creator._id) return;
  //   const instance = this.formRef.current as FormInstance;
  //   instance.setFieldsValue({
  //     content: `${instance.getFieldValue('content')} ${emoji} `
  //   });
  //   this.setState({ text: `${text} ${emoji} ` });
  // }

  render() {
    const {
      creator, requesting
    } = this.props;
    if (!this.formRef) this.formRef = createRef();
    return (
      <Form
        ref={this.formRef}
        name="comment-form"
        className={s['comment-form']}
        onFinish={this.onFinish.bind(this)}
        initialValues={{
          content: ''
        }}
      >
        <span className={s['section-avatar']}>
          <img alt="creator-img" src={creator?.avatar || '/no-avatar.png'} />
        </span>
        <span className={s['section-comment']}>
          <Form.Item
            name="content"
          >
            <TextArea
              disabled={!creator._id}
              maxLength={250}
              rows={1}
              placeholder="Add a comment here"
              style={{ height: '40px' }}
            />
          </Form.Item>
        </span>
        {/* <span className={s['grp-emotions']}>
          <SmileOutlined />
          <Emotions onEmojiClick={this.onEmojiClick.bind(this)} />
        </span> */}
        <span className={s['section-btn']}>
          <Button className={s['submit-btn']} htmlType="submit" disabled={requesting} type="primary">
            <SendOutlined />
          </Button>
        </span>
      </Form>
    );
  }
}
