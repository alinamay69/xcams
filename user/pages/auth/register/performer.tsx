import { settingService } from '@services/setting.service';
import { message } from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';

import style from './model-register.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const FormRegisterPlaceHolder = dynamic(() => import('@components/common/layout').then((res) => res.FormRegisterPlaceHolder));
const ModelRegisterForm = dynamic(() => import('@components/auth/register/model-register-form'));

const mapStates = (state) => ({
  loggedIn: state.auth.loggedIn,
  singularTextModel: state.ui.singularTextModel
});

const connector = connect(mapStates);

type PropsFromRedux = ConnectedProps<typeof connector>;

function PerformerRegisterPage({
  loggedIn
}: PropsFromRedux) {
  const router = useRouter();
  const [setting, setSetting] = useState<Record<string, any>>({});
  const { t } = useTranslation();
  const placeholderLoginUrl = useSelector((state: any) => state.ui.placeholderLoginUrl);

  const getSettingKeys = async () => {
    const metaSettings = await settingService.valueByKeys([
      'googleReCaptchaEnabled',
      'googleReCaptchaSiteKey',
      'placeholderLoginUrl'
    ]);
    setSetting(metaSettings.data);
  };

  useEffect(() => {
    getSettingKeys();
  }, []);

  useEffect(() => {
    if (loggedIn) {
      message.info(`${t('common:loggedIn')}!`);
      router.push('/');
    }
  }, [loggedIn]);

  const pageTitle = t('common:modelSignIn');

  return (
    <div className={style['register-page']}>
      <PageTitle title={pageTitle} />
      <div className="form-register-container">
        <ModelRegisterForm
          googleReCaptchaEnabled={setting.googleReCaptchaEnabled}
          googleReCaptchaSiteKey={setting.googleReCaptchaSiteKey}
        />
      </div>
      <FormRegisterPlaceHolder placeholderLoginUrl={placeholderLoginUrl} />
    </div>
  );
}

export default connector(PerformerRegisterPage);
