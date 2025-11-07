import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import { message } from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import React, { PureComponent } from 'react';
import { IOrder } from 'src/interfaces';
import { orderService, productService } from 'src/services';

interface IProps {
  id: string;
}

interface IStates {
  order: IOrder;
  loading: boolean;
  isUpdating: boolean;
}

const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const FormOrder = dynamic(() => import('src/components/order/form-order').then((res) => res.FormOrder), { ssr: false });
const PageTitle = dynamic(() => import('@components/common/page-title'));

class UserOrderDetailPage extends PureComponent<IProps, IStates> {
  static authenticate = true;

  static layout = 'primary';

  static async getInitialProps(ctx) {
    return ctx.query;
  }

  constructor(props: IProps) {
    super(props);
    this.state = {
      order: null,
      loading: false,
      isUpdating: false
    };
  }

  componentDidMount() {
    this.getData();
  }

  async getData() {
    const { id } = this.props;
    try {
      this.setState({ loading: true });
      const order = await orderService.userFindDetails(id);
      this.setState({
        order: order.data
      });
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      this.setState({ loading: false });
    }
  }

  async submit({ shippingCode, deliveryStatus }) {
    const { id } = this.props;
    if (!shippingCode) {
      message.error(formatMessage('errMissingShippingCode'));
      return;
    }
    try {
      this.setState({ isUpdating: true });
      await orderService.update(id, {
        deliveryStatus,
        shippingCode
      });
      message.success(formatMessage('saveChanges'));
      Router.back();
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      this.setState({ isUpdating: false });
    }
  }

  async download() {
    const { order } = this.state;
    const resp = await productService.getDownloadLink(order.productId);
    if (!resp.data?.downloadUrl) {
      return message.error(formatMessage('errSomething'));
    }

    return window.open(resp.data?.downloadUrl, '_blank');
  }

  render() {
    const { order, isUpdating, loading } = this.state;
    return (
      <div className="main-container">
        <PageTitle id="common:myOrderWithNumber" value={order?.orderNumber} />
        <PageHeader title={<FormatTranslation id="common:orderDetail" />} />
        <FormOrder
          order={order}
          loading={loading}
          isUpdating={isUpdating}
          onFinish={this.submit.bind(this)}
          onDownloadClick={this.download.bind(this)}
          isUser
          disableUpdate
        />
      </div>
    );
  }
}

export default UserOrderDetailPage;
