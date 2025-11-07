import NumberFormat from '@components/common/layout/numberformat';
// import { FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Popover } from 'antd';
import React from 'react';
import { connect } from 'react-redux';

import style from './token-card.module.less';

interface IProps {
  name: string;
  token: number;
  price: number;
  onBuyToken?: Function;
  buying?: boolean;
  currencySymbol?: string;
  description?: string;
  paypalEnabled?: boolean;
  ccbillEnabled?: boolean;
}

function TokenCard({
  token,
  price,
  name,
  buying = false,
  currencySymbol = '$',
  description = '',
  onBuyToken = () => { },
  paypalEnabled = false,
  ccbillEnabled = false
}: IProps) {
  return (
    <div className={style['token-card']}>
      <div className="card-image">
        <div className="coin">
          <div className="current-coin">
            <img src="/crown.png" alt="" />
            <span>
              x
              {token}
            </span>
          </div>
        </div>
      </div>
      {/* <NumberFormat value={}/> */}
      <NumberFormat value={token} suffix=" Token for " />
      <NumberFormat value={price} prefix={currencySymbol} />
      <br />
      <p>{name}</p>
      {description ? (<Popover content={description}><div className="description">{description}</div></Popover>) : (<div style={{ color: '#000000' }}>No description</div>)}
      {ccbillEnabled && (
        <Button
          type="primary"
          onClick={() => onBuyToken()}
          loading={buying}
          disabled={buying}
        >
          Buy with CCBill
        </Button>
      )}
      {paypalEnabled && (
        <>
          <br />
          <br />
          <Button
            type="primary"
            onClick={() => onBuyToken('paypal')}
            loading={buying}
            disabled={buying}
          >
            Buy with Paypal
          </Button>
        </>
      )}
    </div>
  );
}

const mapStateToProps = (state: any) => ({
  ...state.ui,
  paypalEnabled: state.settings?.paypalEnabled,
  ccbillEnabled: state.settings?.ccbillEnabled
});
export default connect(mapStateToProps)(TokenCard);
