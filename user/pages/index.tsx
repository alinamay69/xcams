import { Carousel } from '@components/common/base/carousel';
import PerformerGrid from '@components/performer/performer-grid';
import { formatMessage } from '@components/translation/FormatTranslation';
import { checkUserLogin } from '@lib/utils';
import {
  searchPerformer,
  updatePerformerFavourite
} from '@redux/performer/actions';
import { currentUserSelector } from '@redux/selectors';
import { streamService } from '@services/stream.service';
import { message } from 'antd';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
// import Head from 'next/head';
import type { Router } from 'next/router';
import { withRouter } from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import {
  useContext, useEffect, useState
} from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { IBanner, IUser } from 'src/interfaces';
import { bannerService, settingService, storyService } from 'src/services';
import { SocketContext } from 'src/socket';

const SeoMetaHead = dynamic(() => import('@components/common/seo-meta-head'));
// const PerformerGrid = dynamic(() => import('@components/performer/performer-grid'), { ssr: false });
const PerformerFilter = dynamic(() => import('@components/user/performer-filter'));
const StoryList = dynamic(() => import('@components/story/list'));

const mapStates = (state: any) => ({
  countries: state.settings.countries,
  loggedIn: state.auth.loggedIn,
  categories: state.performer.categories.data,
  settings: state.settings,
  performers: state.performer.performers
});

const mapDispatch = {
  dispatchSearchPerformer: searchPerformer,
  dispatchUpdatePerformerFavorite: updatePerformerFavourite
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

type PopsMeta = {
  homeTitle: string;
  metaKeywords: string;
  metaDescription: string;
  banners: IBanner[];
  userUrl: string;
};

type PropsWithRouter = {
  router: Router
}

function LandingPage({
  homeTitle,
  metaKeywords,
  metaDescription,
  userUrl,
  banners,
  countries,
  categories,
  performers,
  dispatchSearchPerformer,
  router,
  loggedIn
}: PopsMeta & PropsFromRedux & PropsWithRouter) {
  const initQueryState = {
    offset: 0,
    limit: 60,
    gender: '',
    category: '',
    country: '',
    sortBy: '',
    sort: 'desc',
    liveCategoryId: ''
  };
  const { socketStatus, connected, getSocket } = useContext(SocketContext);
  const [filterQuery, setFilterQuery] = useState(initQueryState);
  const [categoriesStream, setCategoriesStream] = useState([]);

  const { t } = useTranslation();

  const user = useSelector((state) => currentUserSelector(state)) as IUser;

  const [storyList, setStoryList] = useState([]);
  const [storyById, setStoryById] = useState<any>([]);
  const [showPopupStory, setShowPopupStory] = useState(false);

  const getStory = async () => {
    try {
      const resp = await storyService.getPerformerStory();
      setStoryList(resp.data);
    } catch (e) {
      const err = await e;
      message.error(err?.message || `${t('common:errOccured')}`);
    }
  };

  const handleViewStories = async (id) => {
    if (!checkUserLogin(loggedIn, user)) {
      message.error(`${t('common:pleaseLoginViewStory')}`);
      router.push('/auth/login/user');
      return;
    }
    try {
      const resp = await storyService.search({ performerId: id });
      setStoryById(resp.data.data);
      setShowPopupStory(true);
    } catch (e) {
      const err = await e;
      message.error(err?.message || `${t('common:errOccured')}`);
    }
  };

  const search = debounce(() => {
    dispatchSearchPerformer({
      ...filterQuery,
      ...router.query
    });
  }, 100);

  const setFilter = (name: string, value: any) => {
    setFilterQuery({
      ...filterQuery,
      [name]: value
    });
  };

  const clearFilter = () => {
    setFilterQuery(initQueryState);
  };

  const handleSocketConnect = () => {
    const socket = getSocket();
    if (socket) {
      // TODO - recheck this logi
      socket.on('modelUpdateStatus', () => {});
      socket.on('modelUpdateStreamingStatus', () => {});
    }
  };

  const handleSocketDisconnect = () => {
    const socket = getSocket();
    if (socket) {
      socket.off('modelUpdateStatus', () => {});
      socket.off('modelUpdateStreamingStatus', () => {});
    }
  };

  const handleDeleteStory = async (story) => {
    try {
      await storyService.delete(story._id);
      message.success('Story deleted!');
      setShowPopupStory(false);
      getStory();
    } catch (e) {
      const err = await e;
      message.error(err?.message || `${t('common:errOccured')}`);
    }
  };

  const getCategoriesStream = async () => {
    const rep = await streamService.search({ limit: 999 });
    setCategoriesStream(rep.data.data);
  };

  useEffect(() => {
    if (!connected()) return handleSocketDisconnect();

    handleSocketConnect();

    return handleSocketDisconnect;
  }, [socketStatus]);

  useEffect(() => {
    search();
  }, [router.query.q]);

  useEffect(() => {
    search();
  }, [filterQuery]);

  useEffect(() => {
    getCategoriesStream();
    getStory();
  }, []);

  return (
    <>
      <div className="homepage">
        <SeoMetaHead
          pageTitle={homeTitle}
          description={metaDescription}
          keywords={metaKeywords}
          canonicalLink={userUrl}
        />
        {storyList && (
          <Carousel
            itemList={storyList.map((item) => ({
              thumbnail: item.avatar || '/no-avatar.png',
              id: item._id,
              isOnline: item.isOnline,
              profileStatus: item.profileStatus,
              onClick: handleViewStories
            }))}
          />
        )}
        <PerformerFilter
          categoryStream={categoriesStream}
          countries={countries}
          categories={categories}
          setFilter={setFilter}
          clearFilter={clearFilter}
          {...filterQuery}
        />
        <PerformerGrid
          title={formatMessage('liveCams')}
          isPage
          banners={banners}
          setFilter={setFilter}
          {...performers}
          {...filterQuery}
        />
      </div>
      <StoryList
        items={storyById}
        visible={showPopupStory}
        cancel={() => setShowPopupStory(false)}
        performer={storyById[0]?.performer}
        setVisible={() => setShowPopupStory(false)}
        onDelete={handleDeleteStory.bind(this)}
      />
    </>
  );
}

LandingPage.getInitialProps = async () => {
  try {
    const [metaSettings, bannerResp] = await Promise.all([
      settingService.valueByKeys(['metaKeywords', 'metaDescription', 'homeTitle', 'userUrl']),
      bannerService.search()
    ]);
    const meta = metaSettings.data;
    return {
      homeTitle: meta.homeTitle,
      metaKeywords: meta.metaKeywords || '',
      metaDescription: meta.metaDescription || '',
      banners: bannerResp.data?.data || [],
      userUrl: meta.userUrl
    };
  } catch (e) {
    return {
      homeTitle: '',
      metaKeywords: '',
      metaDescription: '',
      banners: [],
      userUrl: ''
    };
  }
};

export default connector(withRouter(LandingPage));
