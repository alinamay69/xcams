import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  message,
  Row,
  Select,
  Space,
  Statistic
} from 'antd';
import moment from 'moment';
import React from 'react';
import { useSelector } from 'react-redux';
import {
  PAYMENT_ACCOUNT,
  paymentAccountTypes,
  PayoutRequestInterface
} from 'src/interfaces';
import { tailFormItemLayout } from 'src/lib';
import { payoutRequestService } from 'src/services';

import style from './index.module.less';

interface Props {
  submit(value): Function;
  submitting: boolean;
  payout: Partial<PayoutRequestInterface>;
  role?: string;
}

function PayoutRequestForm({
  payout,
  submit,
  submitting,
  role = 'performer'
}: Props) {
  const [tokenMustPay, setTokenMustPay] = React.useState(
    payout.tokenMustPay || 0
  );
  // const [previousPaidOut, setPreviousPaidOut] = React.useState(
  //   payout.previousPaidOut || 0
  // );
  // const [pendingToken, setPendingToken] = React.useState(
  //   payout.pendingToken || 0
  // );

  const payoutGateway: any[] = useSelector((state: any) => state.settings.payoutGateway) || [];
  const [form] = Form.useForm();
  const {
    paymentAccountType, requestNote, fromDate, toDate
  } = payout;

  const handleDateChange = async (_, dateStrings: string[]) => {
    try {
      if (!dateStrings[0] || !dateStrings[1]) return;

      const query = {
        fromDate: new Date(dateStrings[0]).toISOString(),
        toDate: new Date(dateStrings[1]).toISOString()
      };
      const resp = await payoutRequestService.calculate(query, role);
      setTokenMustPay(resp.data.totalPrice);
      // setPreviousPaidOut(resp.data.paidPrice);
      // setPendingToken(resp.data.remainingPrice);
    } catch {
      message.error(formatMessage('errSomething'));
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      className={style['payout-request-form']}
      name="payoutRequestForm"
      onFinish={submit}
      initialValues={{
        paymentAccountType: paymentAccountType || PAYMENT_ACCOUNT.WIRE,
        requestNote: requestNote || '',
        date: fromDate && toDate ? [moment(fromDate), moment(toDate)] : []
      }}
    >
      <Row>
        <Col xs={24} sm={24}>
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: `${formatMessage('errInputTheDate')}!` }]}
          >
            <DatePicker.RangePicker showTime onChange={handleDateChange} disabled={!!payout?._id} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={24}>
          <Space size="large">
            <Statistic
              title={formatMessage('earningsForSelectedDate')}
              value={tokenMustPay}
              precision={2}
            />
            {/* <Statistic
              title="Previous Payout"
              value={previousPaidOut}
              precision={2}
            />
            <Statistic
              title="Paid Amount"
              value={pendingToken}
              precision={2}
            /> */}
          </Space>
        </Col>
      </Row>
      <Form.Item label={formatMessage('paymentAccountType')} name="paymentAccountType">
        <Select disabled={!!payout?._id}>
          {paymentAccountTypes.map((t) => {
            if (!payoutGateway.includes(t.value)) return null;
            return (
              <Select.Option value={t.value} key={t.value}>
                {t.title}
              </Select.Option>
            );
          })}
        </Select>
      </Form.Item>
      <Form.Item label={formatMessage('comment')} name="requestNote">
        <Input.TextArea rows={4} disabled={!!payout?._id} />
      </Form.Item>
      <Form.Item {...tailFormItemLayout}>
        <Button
          type="primary"
          loading={submitting}
          htmlType="submit"
          disabled={!tokenMustPay || !!payout?._id}
        >
          <FormatTranslation id="common:saveChange" />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default PayoutRequestForm;
