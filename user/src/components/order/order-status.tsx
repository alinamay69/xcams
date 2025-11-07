import { FormatTranslation } from '@components/translation/FormatTranslation';
import { Tag } from 'antd';
import React, { PureComponent } from 'react';

interface IProps {
  status: string;
}

export class OrderStatus extends PureComponent<IProps> {
  renderStatus(status: string) {
    switch (status) {
      case 'processing':
        return (
          <Tag color="processing">
            {' '}
            <FormatTranslation id="common:processing" />
          </Tag>
        );
      case 'shipping':
        return <Tag color="warning"><FormatTranslation id="common:shipping" /></Tag>;
      case 'delivered':
        return <Tag color="success"><FormatTranslation id="common:delivered" /></Tag>;
      case 'refunded':
        return (
          <Tag color="error">
            {' '}
            <FormatTranslation id="common:refunded" />
          </Tag>
        );
      case 'created':
        return <Tag color="default"><FormatTranslation id="common:created" /></Tag>;
      default:
        return <Tag color="default"><FormatTranslation id="common:pending" /></Tag>;
    }
  }

  render() {
    const { status } = this.props;
    return this.renderStatus(status);
  }
}
