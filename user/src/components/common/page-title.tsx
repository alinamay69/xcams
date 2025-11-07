import { truncate } from 'lodash';
import Head from 'next/head';
import useTranslation from 'next-translate/useTranslation';
import { connect, ConnectedProps } from 'react-redux';

export interface IPageTitleProps {
  title?: string;
  id?: string;
  value?: any;
}

const mapStates = (state: any) => ({
  ui: state.ui
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

function PageTitle({
  title = null,
  ui,
  id = null,
  value = null
}: PropsFromRedux & IPageTitleProps) {
  const { t } = useTranslation();
  const itemTitle = id ? t(id, { value }) : `${truncate(title)} | ${ui.siteName}`;

  return (
    <Head>
      <title>{itemTitle}</title>
    </Head>
  );
}

export default connector(PageTitle);
