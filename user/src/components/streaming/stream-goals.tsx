import { generateUuid } from '@lib/string';
import { receiveStreamMessageSuccess } from '@redux/stream-chat/actions';
import { streamGoalsService } from '@services/stream-goals.service';
import { Button, Modal } from 'antd';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

interface Props {
  streamId: string;
  conversationId: string;
}

export function StreamGoals({ streamId, conversationId }: Props) {
  const [show, setShow] = useState(false);
  const [content, setContent] = useState('');
  const getStreamGoalInterval = useRef<any>();
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);
  const { t } = useTranslation();

  const dispatch = useDispatch();

  const getStremGoals = async (loaded = false) => {
    if (!streamId) return;
    try {
      const response = await streamGoalsService.getStreamGoals(streamId);

      const streamGoal = { ...response.data };

      if (!streamGoal._id) return;

      const text = response.data.goals.sort((a, b) => -a.ordering + b.ordering).reduce((a, b) => `${a} <br /> <img src="/coin-svgrepo-com.svg" /> #${b.ordering} - ${b.name} - ${b.token} tokens`, '');
      response.data.goals.length && setContent(text);

      if (loaded) {
        getStreamGoalInterval.current = setTimeout(() => { getStremGoals(true); }, 5000);
        return;
      }

      const initiliazed = !!activeConversation?.data?._id;
      initiliazed && dispatch(receiveStreamMessageSuccess({
        _id: generateUuid(),
        conversationId,
        type: 'notification',
        text
      }));

      getStreamGoalInterval.current = setTimeout(() => { getStremGoals(initiliazed); }, 3000);
    } catch (e) {
      // const error = await e;
      // message.error(getResponseError(error));
    }
  };

  useEffect(() => {
    setTimeout(getStremGoals, 1000);

    return () => {
      clearTimeout(getStreamGoalInterval.current);
      getStreamGoalInterval.current = null;
    };
  }, [streamId]);

  return (
    <>
      <Button
        onClick={() => setShow(true)}
        type="primary"
        style={{ margin: 5 }}
      >
        {t('common:goalMenu')}
      </Button>
      <Modal
        title={t('common:goalMenu')}
        footer={null}
        visible={show}
        onCancel={() => setShow(false)}
      >
        {!content.length
          ? (<div className="text-center">{t('common:goalNotFound')}</div>)
          : (
            <div dangerouslySetInnerHTML={{ __html: content }} />)}
      </Modal>
    </>
  );
}
