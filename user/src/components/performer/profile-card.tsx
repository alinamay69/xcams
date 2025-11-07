/* eslint-disable jsx-a11y/control-has-associated-label */
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon
} from '@components/common/base/icons';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Col, Row, Skeleton
} from 'antd';
import Link from 'next/link';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { capitalizeFirstLetter, formatDate, getAge } from 'src/lib';

import style from './profile-card.module.less';

interface IProps {
  performer: IPerformer;
  searching?: boolean;
  placeholderAvatarUrl?: string;
}

const renderPerformerTags = (tags: string[] = []) => tags.map((tag, index) => (
  <Link
    key={`performer-tag-${tag}`}
    href={{ pathname: '/search/models', query: { tag } }}
    as={`/tag/${tag}`}
  >
    <a>
      <span>
        #
        {index < tags.length - 1 ? `${tag}, ` : tag}
      </span>
    </a>
  </Link>
));

function ProfileCard({
  performer,
  searching = false,
  placeholderAvatarUrl = '/no-avatar.png'
}: IProps) {
  const {
    avatar,
    username,
    createdAt,
    gender,
    // ethnicity,
    country,
    // height,
    // weight,
    dateOfBirth,
    tags,
    socials,
    // eyes,
    lastStreamingTime
  } = performer;
  return (
    <div className={style['profile-card']}>
      {searching ? (
        <Skeleton loading paragraph={{ rows: 4 }} />
      ) : (
        <>
          <div className="avatar">
            <img src={avatar || placeholderAvatarUrl} alt="" />
          </div>

          <div className="profile">
            <table>
              <tbody>
                <tr>
                  <th style={{ width: 150, minWidth: 150 }} />
                  <th />
                </tr>
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:username" />
                  </td>
                  <td className="text">
                    {username}
                  </td>
                </tr>
                {gender && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:gender" />
                  </td>
                  <td className="text">
                    {gender}
                  </td>
                </tr>
                )}
                {createdAt && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:memberSince" />
                  </td>
                  <td className="text">
                    {formatDate(createdAt, 'MMMM DD, YYYY')}
                  </td>
                </tr>
                )}
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:lastBroadcast" />
                  </td>
                  <td className="text">
                    {lastStreamingTime && formatDate(lastStreamingTime, 'LLLL')}
                  </td>
                </tr>
                {/* {ethnicity && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:ethnicity" />
                  </td>
                  <td className="text">
                    {ethnicity}
                  </td>
                </tr>
                )} */}
                {/* <div className="orientationn">
              <span className="lable">Orientation: </span>
              <span className="" style={{ textTransform: 'capitalize' }} />
            </div> */}
                {dateOfBirth && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:age" />
                  </td>
                  <td className="text">
                    {getAge(dateOfBirth)}
                  </td>
                </tr>
                )}
                {country && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:country" />
                  </td>
                  <td className="text">
                    {country}
                  </td>
                </tr>
                )}
                {/* {height && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:height" />
                  </td>
                  <td className="text">
                    {height}
                  </td>
                </tr>
                )} */}
                {/* {weight && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:weight" />
                  </td>
                  <td className="text">
                    {weight}
                  </td>
                </tr>
                )} */}
                {/* {eyes && (
                <tr>
                  <td className="lable">
                    <FormatTranslation id="common:eyes" />
                  </td>
                  <td className="text">
                    {eyes}
                  </td>
                </tr>
                )} */}
              </tbody>
            </table>
          </div>
          <br />
          {performer.aboutMe && (
          <p>
            <FormatTranslation id="common:about" />
            {' '}
            {username}
          </p>
          )}
          <div className="bio">
            <span>{performer.aboutMe}</span>
          </div>
          <br />
          <p><FormatTranslation id="common:whatWeDoWebcam" /></p>
          {tags && tags.length > 0 && <div className="tags">{renderPerformerTags(tags)}</div>}
          {performer.schedule
            && (
            <>
              <p>{`Working hours of ${capitalizeFirstLetter(performer.username)}`}</p>
              <Row className="schedule">
                {performer.schedule
                  && Object.keys(performer.schedule).map((index: string) => (
                    <Col sm={{ span: 8 }} xs={{ span: 12 }} key={index}>
                      <span
                        style={{
                          color: '#ff0066',
                          fontWeight: 'bold',
                          textTransform: 'uppercase'
                        }}
                      >
                        {`${index}  `}
                      </span>
                      <span
                        style={{
                          color: '#000000',
                          fontWeight: 'bold'
                        }}
                      >
                        {!performer.schedule[index].closed && performer.schedule[index]?.start !== '00:00' && performer.schedule[index]?.end !== '00:00'
                          ? `${performer.schedule[index]?.start || 'N/A'} - ${performer.schedule[index]?.end || 'N/A'}`
                          : 'N/A'}
                      </span>
                    </Col>
                  ))}
              </Row>
            </>
            )}
          <br />
          {socials && socials.length > 0 && <p>Find Me On</p>}
          <Row className="social" gutter={10}>
            {socials && socials.facebook && (
            <Col>
              <a href={socials.facebook} target="_blank" rel="noreferrer">
                <Button
                  type="primary"
                  style={{ padding: 0, width: 36, height: 32 }}
                >
                  <FacebookIcon />
                </Button>
              </a>
            </Col>
            )}
            {socials && socials.twitter && (
            <Col>
              <a href={socials.twitter} target="_blank" rel="noreferrer">
                <Button
                  type="primary"
                  style={{ padding: 0, width: 36, height: 32 }}
                >
                  <TwitterIcon />
                </Button>
              </a>
            </Col>
            )}
            {socials && socials.instagram && (
            <Col>
              <a href={socials.instagram} target="_blank" rel="noreferrer">
                <Button
                  type="primary"
                  style={{ padding: 0, width: 36, height: 32 }}
                >
                  <InstagramIcon />
                </Button>
              </a>
            </Col>
            )}
          </Row>
        </>
      )}
    </div>
  );
}

export default ProfileCard;
