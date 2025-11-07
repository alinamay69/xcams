import { CloseOutlined, EllipsisOutlined } from '@ant-design/icons';
import { formatDateFromnow } from '@lib/index';
import { currentUserSelector } from '@redux/selectors';
import { storyService } from '@services/story.service';
import {
  Button,
  Modal
} from 'antd';
import classNames from 'classnames';
import useTranslation from 'next-translate/useTranslation';
import {
  useEffect,
  useRef,
  useState
} from 'react';
import ReactInstaStories from 'react-insta-stories';
import { useSelector } from 'react-redux';
import {
  IPerformer
} from 'src/interfaces';

import style from './story.module.less';

interface IProps {
  items: any;
  visible: boolean;
  cancel: any;
  onDelete?: Function;
  performer: IPerformer;
  setVisible: Function;
}

function StoryList({
  items,
  visible,
  cancel,
  performer,
  onDelete = () => { },
  setVisible = () => { }
}: IProps) {
  const currentUser = useSelector((state) => currentUserSelector(state)) as any;
  const itemSourceIds = items.map((a) => a.performerId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [openStoryEdit, setOpenStoryEdit] = useState(false);
  const [editStory, setEditStory] = useState([]) as any;

  const { t } = useTranslation();

  const deleteStory = () => {
    onDelete && onDelete(editStory);
    setOpenStoryEdit(false);
  };

  const onStoryStart = async (s) => {
    setCurrentIndex(s);
  };

  const onStoryEnd = (e) => {
    setCurrentIndex(e + 1);
  };

  const onAllStoriesEnd = () => {
    setCurrentIndex(0);
    setVisible();
  };

  const openEditStory = (data) => {
    setOpenStoryEdit(true);
    setEditStory(data);
  };

  const closeStoryEdit = () => {
    setOpenStoryEdit(false);
  };

  const increaseView = async (id: string) => {
    try {
      await storyService.increaseView(id);
      // eslint-disable-next-line no-empty
    } catch { }
  };

  const initialStories = items.map((item: any) => ({
    // eslint-disable-next-line react/no-unstable-nested-components
    content: () => {
      const ref = useRef<HTMLDivElement>();

      useEffect(() => {
        increaseView(item._id);
      }, []);

      return (
        <div className="story-wrapper" ref={ref} aria-hidden>
          <div className="story-container">
            <div className="story-header">
              <div className="story-info">
                <div className="story-avatar">
                  <img className="performer-avatar" alt="" src={performer.avatar} />
                </div>
                <div className="screenname">
                  <a>{performer.username}</a>
                  <img src="./verified.png" alt="" width={20} height={20} />
                </div>
                <div className="story-time-passed">
                  {formatDateFromnow(item.updatedAt)}
                </div>
                <div className="story-menu">
                  <EllipsisOutlined hidden={!(currentUser && currentUser?._id === itemSourceIds[0])} onClick={() => openEditStory(item)} />
                </div>
                <div className="story-report">
                  <span className="close">
                    <CloseOutlined onClick={cancel} />
                  </span>
                </div>
              </div>
            </div>
            {item.type === 'image' && (
              <img className="story-image" src={item.filePath} alt="" />
            )}
            {item.type === 'video' && (
              <video
                className="video-js"
                key={item._id}
                autoPlay
                playsInline
                src={item.filePath}
              />
            )}
          </div>
        </div>
      );
    }
  }));

  return (
    <Modal
      visible={visible}
      onCancel={cancel}
      centered
      footer={false}
      maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
      className={style['story-popup']}
      destroyOnClose
    >
      <div className="story-arrow">
        <div
          className={classNames('prew-arrow', {
            active: currentIndex === 0
          })}
        />
        <div
          className={classNames('next-arrow', {
            active: currentIndex === items.length - 1
          })}
        />
      </div>
      {initialStories && initialStories.length > 0 && (
        <ReactInstaStories
          stories={initialStories}
          defaultInterval={15000}
          width={355}
          onStoryStart={onStoryStart}
          onStoryEnd={onStoryEnd}
          onAllStoriesEnd={onAllStoriesEnd}
        />
      )}
      <Modal
        visible={openStoryEdit}
        onCancel={closeStoryEdit}
        centered
        footer={false}
        maskStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        className={style['story-edit-popup']}
      >
        <Button className="story-edit-btn" onClick={() => deleteStory()}>{t('common:deleteStory')}</Button>
      </Modal>
    </Modal>
  );
}

export default StoryList;
