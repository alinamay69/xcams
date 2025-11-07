import { FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError, getSearchData } from '@lib/utils';
import {
  getStudioPayoutRequest,
  removeStudioPayoutRequest
} from '@redux/studio/actions';
import { Button, message } from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import React, { PureComponent } from 'react';
import { connect } from 'react-redux';
import { ISearch, PayoutRequestInterface } from 'src/interfaces';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const PayoutRequestList = dynamic(() => import('src/components/payout-request/table'), { ssr: false });

interface IProps {
  data: PayoutRequestInterface[];
  total: number;
  error: any;
  searching: boolean;
  getStudioPayoutRequest: Function;
  // removePayoutRequest: Function;
}

interface IStates extends ISearch {
  filter?: any;
}

class PerformerPayoutRequestPage extends PureComponent<IProps, IStates> {
  static authenticate = 'studio';

  static layout = 'primary';

  constructor(props: IProps) {
    super(props);
    this.state = {
      limit: 10,
      offset: 0,
      sortBy: 'createdAt',
      sort: 'desc'
    };
  }

  componentDidMount() {
    const { getStudioPayoutRequest: dispatchGetStudioPayoutRequest } = this.props;
    dispatchGetStudioPayoutRequest(this.state);
  }

  componentDidUpdate(preProps: IProps, prevStates: IStates) {
    const { getStudioPayoutRequest: dispatchGetStudioPayoutReq, error } = this.props;
    if (prevStates !== this.state) {
      dispatchGetStudioPayoutReq(this.state);
    }

    if (error && error !== preProps.error) {
      message.error(getResponseError(error));
    }
  }

  onChange(pagination, filters, sorter) {
    const oldState = this.state;
    this.setState(getSearchData(pagination, filters, sorter, oldState));
  }

  render() {
    const { data, searching, total } = this.props;
    const { limit } = this.state;

    return (
      <div className={style['payout-request-page']}>
        <PageTitle id="common:payoutRequest" />
        <PageHeader title={<FormatTranslation id="common:payoutRequest" />} />
        <div className="ant-page-header">
          <Button
            type="primary"
            onClick={() => Router.push('/studio/payout-requests/create')}
          >
            <FormatTranslation id="common:createNewPayoutRequest" />
          </Button>
        </div>
        {data ? (
          <PayoutRequestList
            payouts={data}
            searching={searching}
            total={total}
            onChange={this.onChange.bind(this)}
            pageSize={limit}
              // eslint-disable-next-line jsx-a11y/aria-role
            role="studio"
          />
        ) : (
          <p>
            <FormatTranslation id="common:errNoRequest" />
            .
          </p>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.studio.studioPayout
});
const mapDispatch = { getStudioPayoutRequest, removeStudioPayoutRequest };
export default connect(
  mapStateToProps,
  mapDispatch
)(PerformerPayoutRequestPage);
