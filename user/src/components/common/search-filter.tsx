/* eslint-disable react/require-default-props */
import {
  Col, DatePicker,
  Input, Row, Select
} from 'antd';
import { PureComponent } from 'react';

const { RangePicker } = DatePicker;
interface IProps {
  onSubmit: Function;
  statuses?: {
    key: string;
    text?: string;
  }[];
  type?: {
    key: string;
    text?: string;
  }[];
  searchWithKeyword?: boolean;
  dateRange?: boolean;
  searchPaymentGateway?: boolean;
  searchPayoutStatus?: boolean;
}

export class SearchFilter extends PureComponent<IProps> {
  render() {
    const {
      statuses = [],
      type = [],
      searchWithKeyword,
      dateRange,
      onSubmit,
      searchPaymentGateway,
      searchPayoutStatus
    } = this.props;
    return (
      <Row gutter={24}>
        {searchWithKeyword && (
          <Col lg={8} md={8} xs={12}>
            <Input
              placeholder="Enter keyword"
              onChange={(evt) => this.setState({ q: evt.target.value })}
              onPressEnter={() => onSubmit(this.state, () => onSubmit(this.state))}
            />
          </Col>
        )}
        {statuses && statuses.length ? (
          <Col lg={8} md={8} xs={12}>
            <Select
              onChange={(val) => this.setState({ status: val }, () => onSubmit(this.state))}
              style={{ width: '100%' }}
              placeholder="Select status"
              defaultValue=""
            >
              {statuses.map((s) => (
                <Select.Option key={s.text} value={s.key}>
                  {s.text || s.key}
                </Select.Option>
              ))}
            </Select>
          </Col>
        ) : null}
        {type && type.length ? (
          <Col lg={8} md={8} xs={12}>
            <Select
              onChange={(val) => this.setState({ type: val }, () => onSubmit(this.state))}
              style={{ width: '100%' }}
              placeholder="Select type"
              // defaultValue=""
            >
              {type.map((s) => (
                <Select.Option key={s.text} value={s.key}>
                  {s.text || s.key}
                </Select.Option>
              ))}
            </Select>
          </Col>
        ) : null}

        {searchPaymentGateway && (
          <Col lg={8} md={8} xs={12}>
            <Select
              onChange={(val) => this.setState({ paymentGateway: val }, () => onSubmit(this.state))}
              style={{ width: '100%' }}
              placeholder="Payment Method"
              defaultValue=""
            >
              <Select.Option key="method" value="">
                Payment Method
              </Select.Option>
              <Select.Option key="wallet" value="wallet">
                Wallet
              </Select.Option>
              <Select.Option key="ccbill" value="ccbill">
                CCBill
              </Select.Option>
              <Select.Option key="paypal" value="paypal">
                Paypal
              </Select.Option>
            </Select>
          </Col>
        )}
        {searchPayoutStatus && (
          <Col lg={8} md={8} xs={12}>
            <Select
              onChange={(val) => this.setState({ payoutStatus: val }, () => onSubmit(this.state))}
              style={{ width: '100%' }}
              placeholder="Payout Status"
              defaultValue=""
            >
              <Select.Option key="method" value="">
                Payout Status
              </Select.Option>
              <Select.Option key="done" value="done">
                Paid
              </Select.Option>
              <Select.Option key="pending" value="pending">
                Unpaid
              </Select.Option>
              <Select.Option key="rejected" value="rejected">
                Rejected
              </Select.Option>
            </Select>
          </Col>
        )}
        {dateRange && (
          <Col lg={8} xs={24}>
            <RangePicker
              style={{ width: '100%' }}
              onChange={(dates: [any, any], dateStrings: [string, string]) => this.setState({
                fromDate: dateStrings[0],
                toDate: dateStrings[1]
              }, () => onSubmit(this.state))}
            />
          </Col>
        )}
      </Row>
    );
  }
}
