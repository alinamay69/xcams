import { FormatTranslation } from '@components/translation/FormatTranslation';
import { isUrl } from '@lib/string';
import { tokenPackageService } from '@services/token-package.service';
import {
  Col, Divider,
  message, Row
} from 'antd';
import dynamic from 'next/dynamic';
import React, { PureComponent } from 'react';
import { ITokenPackage } from 'src/interfaces';
import { getResponseError } from 'src/lib/utils';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const Loader = dynamic(() => import('@components/common/base/loader'), { ssr: false });
const TokenCard = dynamic(() => import('src/components/common/base/token-card'), { ssr: false });

interface IStates {
  tokens: ITokenPackage[];
  fetching: boolean;
  buying: boolean;
}

interface IProps {
  query?: any;
}

class UserTokensPage extends PureComponent<IProps, IStates> {
  static authenticate = true;

  static layout = 'primary';

  static getInitialProps(ctx) {
    const { query } = ctx;
    return {
      action: query.action,
      query
    };
  }

  constructor(props) {
    super(props);
    this.state = {
      tokens: [],
      fetching: false,
      buying: false
    };
  }

  componentDidMount() {
    this.getTokens();
    const { query } = this.props;
    // ccbill redirect
    if (query?.token && query?.PayerID) {
      this.paypalReturn(query);
    }
  }

  async getTokens() {
    try {
      this.setState({ fetching: true });
      const resp = await tokenPackageService.search({
        sortBy: 'ordering',
        sort: 'asc',
        limit: 100
      });
      this.setState({ tokens: resp.data.data || [] });
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      this.setState({ fetching: false });
    }
  }

  async buyToken(tokenPackage: ITokenPackage, gateway = 'ccbill') {
    try {
      this.setState({ buying: true });
      message.info('Processing...');
      const resp = await tokenPackageService.buyTokens(tokenPackage._id, { gateway });
      if (resp.data) {
        if (isUrl(resp.data.paymentUrl)) {
          message.info(`Redirecting to payment ${gateway}...`);
          window.open(resp.data.paymentUrl);
        }
      }
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      this.setState({ buying: null });
    }
  }

  async paypalReturn(query) {
    message.info('Checking your payment...');
    const resp = await tokenPackageService.ppReturn(query);
    if (resp.data?.ok) {
      message.success('Your payment success, please refresh to see the update');
    } else {
      message.error('An error occurred. Please recheck');
    }
  }

  render() {
    const { fetching, tokens, buying } = this.state;
    return (
      <div className={style['funds-tokens-box']}>
        <PageTitle id="common:fundsTokens" />
        <p className="heading-title">
          <span className="heading-left"><FormatTranslation id="common:buyMoreTokens" /></span>
          <span className="heading-right">
            [
            <FormatTranslation id="common:tokensTitle" />
            .]
          </span>
        </p>
        <Divider />
        <div className="tokens-section">
          <div className="tokens-card">
            <Row>
              {fetching ? (
                <Loader />
              ) : tokens && tokens.length ? (
                tokens.map((item) => (
                  <Col xs={12} md={8} xl={6} xxl={4} key={item._id}>
                    <TokenCard
                      name={item.name}
                      token={item.tokens}
                      price={item.price}
                      description={item.description}
                      onBuyToken={(gateway) => this.buyToken(item, gateway)}
                      buying={buying}
                    />
                  </Col>
                ))
              ) : (
                <FormatTranslation id="common:errNoData" />
              )}
            </Row>
          </div>
        </div>
      </div>
    );
  }
}

export default UserTokensPage;
