import classNames from 'classnames';
import Link, { LinkProps } from 'next/link';

import s from './carousel.module.less';

interface Props {
  itemList: {
    linkProps?: LinkProps;
    thumbnail: string;
    id: string;
    isOnline: any;
    profileStatus: string;
    onClick?: (id: string) => void;
  }[];
  classname?: string;
}

export function Carousel({ itemList, classname = '' }: Props) {
  return (
    <div className={(classNames(s['m-box'], classname))}>
      {itemList.map((item) => {
        if (item.linkProps) {
          return (
            <Link {...item.linkProps}>
              <a>
                <div key={item.id} className={s.item}>
                  <div className={s.image}>
                    <img alt="" src={item.thumbnail} />
                  </div>
                </div>
              </a>
            </Link>
          );
        }

        return (
          <div key={item.id} className={s.item} onClick={() => item.onClick && item.onClick(item.id)} aria-hidden>
            <a className={s.avatar}>
              <img
                src={item.thumbnail || '/no-avatar.png'}
                alt="avatar"
              />
            </a>
          </div>
        );
      })}
    </div>
  );
}
