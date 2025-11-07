/* eslint-disable jsx-a11y/label-has-associated-control */
import { settingService } from '@services/setting.service';
import { utilsService } from '@services/utils.service';
import { Select } from 'antd';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

function ChangeLanguageDropdown() {
  const [lang, setLang] = useState('');
  const [languages, setLanguages] = useState([]);
  const router = useRouter();

  const loadLang = async () => {
    const settings: any = await settingService.valueByKeys(['languages']);
    if (settings.data.languages?.length) {
      const languageList: any = await utilsService.languagesList();
      const results = settings.data.languages.map((l) => {
        const country = languageList.data.find((c) => c.code.toLowerCase() === l.toLowerCase());
        return {
          l,
          ...(country || {})
        };
      });
      setLanguages(results);
    }
  };

  const onChange = (l) => {
    router.push(router.pathname, router.asPath, { locale: l });

    router.events.on('routeChangeComplete', () => {
      router.reload();
    });
  };

  useEffect(() => {
    loadLang();
    const { locale } = router;
    setLang(locale);
  }, []);

  if (!languages.length) return null;

  return (
    <div style={{ margin: '0 auto' }}>
      <label style={{ color: '#fff' }}>Select language </label>
      <Select
        style={{ width: '150px' }}
        value={lang}
        placeholder="Select your language"
        onChange={onChange}
      >
        {languages.map((l) => (
          <Select.Option key={l.code} value={l.code}>
            <div className="option-label-item">
              {l.code}
              {' '}
              -
              {l.name}
            </div>
          </Select.Option>
        ))}
      </Select>
    </div>

  );
}

export default ChangeLanguageDropdown;
