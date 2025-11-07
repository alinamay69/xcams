import { createSagas } from '@lib/redux';
import { resetAppState } from '@redux/actions';
import { subAdminService } from '@services/sub-admin.service';
import { message } from 'antd';
import { flatten } from 'lodash';
import Router from 'next/router';
import { put } from 'redux-saga/effects';
import { ILogin } from 'src/interfaces';
import { authService, userService } from 'src/services';

import { updateCurrentUser } from '../user/actions';
import {
  fetchPrivileges,
  login, loginFail, loginSuccess, logout, logoutSuccess, updatePrivileges
} from './actions';

const authSagas = [
  {
    on: login,
    * worker(data: any) {
      try {
        const payload = data.payload as ILogin;
        const resp = (yield authService.login(payload)).data;
        // store token, update store and redirect to dashboard page
        yield authService.setToken(resp.token);

        const userResp = (yield userService.me()).data;
        if (userResp.roles.indexOf('admin') === -1 && userResp.roles.indexOf('sub_admin') === -1) {
          message.error('You don\'t have permission to access this page');
          yield logout();
          return;
        }
        yield put(updateCurrentUser(userResp));
        yield put(loginSuccess());

        Router.push('/dashboard');

        if (userResp.roles.indexOf('sub_admin') !== -1) {
          yield put(fetchPrivileges());
        }
      } catch (e) {
        const error = yield Promise.resolve(e);
        yield put(loginFail(error));
      }
    }
  },
  {
    on: fetchPrivileges,
    * worker() {
      const resp = (yield subAdminService.getMyPrivilege()).data;
      yield put(updatePrivileges(resp));
    }
  },
  {
    on: logout,
    * worker() {
      try {
        yield authService.removeToken();
        yield put(logoutSuccess());
        yield put(resetAppState());
        // TODO - should use a better way?
        Router.push('/auth/login');
      } catch (e) {
        // message.error('Something went wrong!');
      }
    }
  }
];

export default flatten(createSagas(authSagas));
