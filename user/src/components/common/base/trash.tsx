import { DeleteOutlined } from '@ant-design/icons';
import { formatMessage } from '@components/translation/FormatTranslation';
import { Button, Popconfirm } from 'antd';
import React from 'react';

interface P {
  confirm: (e?: React.MouseEvent<HTMLElement>) => void;
}

function PopupConfirm({ confirm }: P) {
  return (
    <Popconfirm
      title={`${formatMessage('areYouSureDeleteItem')}?`}
      okText={formatMessage('yesDelete')}
      cancelText={formatMessage('notDelete')}
      placement="right"
      onConfirm={confirm}
    >
      <Button type="link">
        <DeleteOutlined />
      </Button>
    </Popconfirm>
  );
}

export default PopupConfirm;
