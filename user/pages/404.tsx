import { HomeOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Result } from 'antd';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';

interface P {
  title?: string;
}

function ErrorForbidden({ title = formatMessage('errPageNotFound') }: P) {
  const { t } = useTranslation();
  return (
    <div className="main-container">
      <PageTitle title={title} />
      <Result
        status="404"
        title={title}
        subTitle={`${t('common:errPageNotExist')}.`}
        extra={[
          <Button className="secondary" key="console" onClick={() => Router.push('/')}>
            <HomeOutlined />
            <FormatTranslation id="common:BACKHOME" />
          </Button>,
          <Button key="contact" className="primary" onClick={() => Router.push('/contact-us')}>
            <QuestionCircleOutlined />
            <FormatTranslation id="common:BACKHOME" />
          </Button>
        ]}
      />
    </div>
  );
}

export default ErrorForbidden;
