import { FormatTranslation } from '@components/translation/FormatTranslation';
import { Col, Form, Row } from 'antd';
import Link from 'next/link';
import React from 'react';

const { Item: FormItem } = Form;

interface IFormFooterLogin {
  account: 'user' | 'performer' | 'studio'
}

function FormFooterLogin({
  account
}: IFormFooterLogin) {
  return (
    <Row>
      <Col span={24}>
        {account === 'studio' && (
          <FormItem>
            <FormatTranslation id="common:doNotHaveAccountYet" />
            ?
            {' '}
            <Link href="/studio/register">
              <a><FormatTranslation id="common:signupNow" /></a>
            </Link>
          </FormItem>
        )}
      </Col>
      <Col span={24}>
        {account === 'user' && (
          <FormItem>
            <FormatTranslation id="common:areYouAModel" />
            {' '}
            <Link href="/auth/login/performer">
              <a><FormatTranslation id="common:loginHere" /></a>
            </Link>
          </FormItem>
        )}
        {account === 'performer' && (
          <FormItem>
            <FormatTranslation id="common:areYouAMember" />
            {' '}
            <Link href="/auth/login/user">
              <a><FormatTranslation id="common:loginHere" /></a>
            </Link>
          </FormItem>
        )}
      </Col>
    </Row>
  );
}

export default FormFooterLogin;
