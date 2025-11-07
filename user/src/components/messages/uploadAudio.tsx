/* eslint-disable consistent-return */
import {
  AudioOutlined,
  CloseCircleOutlined,
  SendOutlined
} from '@ant-design/icons';
import { IPerformer } from '@interfaces/performer';
import { currentUserSelector } from '@redux/selectors';
import { messageService } from '@services/message.service';
import { Modal } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import style from './upload-audio.module.less';

interface IProps {
  conversation: any;
  receiver: IPerformer;
}

function AudioMessageUpload({ conversation, receiver }: IProps) {
  const authUser = useSelector(currentUserSelector);

  const [isRecording, setIsRecording] = useState(false);
  const [recorder, setRecorder] = useState(null);
  const [secondsRecorded, setSecondsRecorded] = useState(0);
  const timerRef = useRef<number | null>(null);

  const requestRecorder = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return new MediaRecorder(stream);
  };

  const send = async (file) => {
    const newFile = new File([file], 'record.mp3', {
      type: 'audio/mpeg',
      lastModified: file.lastModified
    });
    await messageService.uploadAudioMessage(
      [{ file: newFile, fieldname: 'message-voice' }],
      {
        text: 'send a voice message',
        conversationId: conversation._id,
        recipientId: receiver._id,
        recipientType: authUser.role === 'user' ? 'performer' : 'user'
      },
      () => {}
    ) as any;
    setIsRecording(false);
    setRecorder(null);
  };

  useEffect(() => {
    // Lazily obtain recorder first time we're recording.
    if (recorder === null) {
      if (isRecording) {
        requestRecorder().then(setRecorder, console.error);
      }
      return;
    }
    // Manage recorder state.
    if (isRecording) {
      recorder.start();
      timerRef.current = window.setInterval(() => {
        setSecondsRecorded((prev) => prev + 1);
      }, 1000);
    } else {
      recorder.stop();
      clearInterval(timerRef.current!);
      setSecondsRecorded(0);
    }
    // Obtain the audio when ready.
    const handleData = (e) => {
      send(e.data);
    };
    recorder.addEventListener('dataavailable', handleData);
    return () => {
      recorder.removeEventListener('dataavailable', handleData);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        setSecondsRecorded(0);
      }
    };
  }, [recorder, isRecording]);

  const onCancelRecording = () => {
    setIsRecording(false);
    setRecorder(null);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  return (
    <div>
      <AudioOutlined
        onClick={() => conversation._id && setIsRecording(true)}
        disabled={isRecording}
        className={style['btn-button']}
      />
      <Modal
        visible={isRecording}
        title={null}
        footer={null}
        width={300}
        className={style['audio-recorder-modal']}
        closable={false}
        centered
      >
        <div className="audio-recorder-bar">
          <div className="recorder__btn">
            <CloseCircleOutlined
              onClick={() => onCancelRecording()}
              disabled={!isRecording}
            />
          </div>
          <div className="recorder__middle">
            {isRecording ? `Recording ${formatTime(secondsRecorded)}` : ''}
          </div>
          <div className="recorder__btn">
            <SendOutlined onClick={() => setIsRecording(false)} />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default AudioMessageUpload;
