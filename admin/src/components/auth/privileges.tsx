import { intersection } from 'lodash';
import { NextPageContext } from 'next';
import Router from 'next/router';
import React from 'react';

export default function withPrivileges(WrappedComponent: any, privileges: string[]) {
  class WrapperComponent extends React.Component {
    static async getInitialProps(ctx: NextPageContext) {
      const state = ctx.store.getState();
      const currentUser = state.user.current;

      if (currentUser?._id && currentUser?.roles.includes('sub_admin')) {
        const myprivileges = state?.auth?.privileges || [];
        const dif = intersection(myprivileges, privileges);

        if (!dif.length) {
          if (typeof window === 'undefined') {
            ctx.res.writeHead && ctx.res.writeHead(302, { Location: '/' });
            ctx.res.end && ctx.res.end();
          } else {
            Router.push('/');
          }
          return {};
        }
      }
      const pageProps = WrappedComponent.getInitialProps
        && (await WrappedComponent.getInitialProps(ctx));
      // Return props.
      return { ...pageProps };
    }

    render() {
      return (
        <WrappedComponent
          {...this.props}
        />
      );
    }
  }
  return WrapperComponent;
}