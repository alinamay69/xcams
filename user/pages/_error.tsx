import useTranslation from 'next-translate/useTranslation';
import React from 'react';

function Error({ statusCode, message = '' }: any) {
  const { t } = useTranslation();

  let msg = '';
  if (message) msg = `${statusCode} - ${message}`;
  else if (statusCode) msg = t('common:errOccurredWithStatusCode', { statusCode });
  else msg = t('common:errOccurredOnClient');

  return (
    <p style={{ textAlign: 'center' }}>
      {msg}
    </p>
  );
}

export default Error;
