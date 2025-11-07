import useTranslation from 'next-translate/useTranslation';
import {
  ReactNode
} from 'react';

interface Props {
  id: string;
  value?: any;
  render?: (value: string) => ReactNode;
}

export function FormatTranslation({ id, render = null, value = null }: Props) {
  const { t } = useTranslation();

  const formatedText = t(id, { value });

  if (typeof render === 'function') {
    return <>{render(formatedText)}</>;
  }

  // eslint-disable-next-line react/jsx-no-useless-fragment
  return <>{formatedText}</>;
}

export const formatMessage = (id: string, namespace = 'common') => {
  if (typeof window === 'undefined') return `${namespace}:${id}`;

  if (window.__NEXT_DATA__.props.__namespaces && window.__NEXT_DATA__.props.__namespaces[namespace]) {
    return window.__NEXT_DATA__.props.__namespaces[namespace][id];
  }

  return id;
};
