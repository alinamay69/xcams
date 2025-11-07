import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon
} from '@components/common/base/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Card, Col, List, Row
} from 'antd';
import React from 'react';
import { IPerformer } from 'src/interfaces';

import style from './profile-detail.module.less';

interface IProps {
  performer: IPerformer;
}

function ListItem({ description, title }: any) {
  return (
    <List.Item>
      <Row style={{ width: '100%' }}>
        <Col className={style['light-text']} sm={{ span: 6 }} xs={{ span: 12 }}>
          {title}
        </Col>
        <Col className={style['light-text']} style={{ fontWeight: 'bold' }} sm={{ span: 18 }} xs={{ span: 12 }}>
          {description}
        </Col>
      </Row>
    </List.Item>
  );
}

function ProfileDetail({ performer }: IProps) {
  return (
    <div className={style['performer-profile-list']}>
      <Row>
        <Col sm={{ span: 12 }} xs={{ span: 24 }}>
          <List itemLayout="horizontal">
            {/* <ListItem description={performer.firstName} title="First Name" />
          <ListItem description={performer.lastName} title="Last Name" /> */}
            <ListItem description={performer.gender} title="Gender" />
            {/* <ListItem description={performer.sexualReference} title="Sexual Preference" />
            <ListItem description={performer.height} title={formatMessage('height')} />
            <ListItem description={performer.weight} title={formatMessage('weight')} />
            <ListItem description={performer.hair} title={formatMessage('hair')} />
            <ListItem description={performer.eyes} title={formatMessage('eyes')} />
            <ListItem description={performer.ethnicity} title={formatMessage('ethnicity')} />
            <ListItem description={performer.pubicHair} title={formatMessage('pubicHair')} /> */}
            <ListItem
              description={
                performer.categories && performer.categories.join(', ')
              }
              title={formatMessage('categories')}
            />
            <ListItem
              description={
                performer.tags && performer.tags.join(', ')
              }
              title={formatMessage('tags')}
            />
            {/* <ListItem description={performer.bust} title={formatMessage('bust')} /> */}
          </List>
          <br />
          <List header={<strong><FormatTranslation id="common:publicLocationInfo" /></strong>}>
            <ListItem description={performer.country} title={formatMessage('country')} />
            <ListItem description={performer.state} title={formatMessage('state')} />
            <ListItem description={performer.city} title={formatMessage('city')} />
          </List>
          <br />
          <Card title={formatMessage('aboutMe')} bordered={false}>
            {performer.aboutMe || '...'}
          </Card>
          <Card title={formatMessage('socialMediaInfo')} bordered={false}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className={style['social-media']}>
                <Button type="primary" style={{ padding: 5, marginRight: 15 }}>
                  <FacebookIcon />
                </Button>
                <a href={performer?.socials?.facebook} target="_blank" rel="noreferrer">{performer?.socials?.facebook}</a>
              </div>
              <div className={style['social-media']}>
                <Button type="primary" style={{ padding: 5, marginRight: 15 }}>
                  <TwitterIcon />
                </Button>
                <a href={performer?.socials?.twitter} target="_blank" rel="noreferrer">{performer?.socials?.twitter}</a>
              </div>
              <div className={style['social-media']}>
                <Button type="primary" style={{ padding: 5, marginRight: 15 }}>
                  <InstagramIcon />
                </Button>
                <a href={performer?.socials?.instagram} target="_blank" rel="noreferrer">{performer?.socials?.instagram}</a>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
export default ProfileDetail;
