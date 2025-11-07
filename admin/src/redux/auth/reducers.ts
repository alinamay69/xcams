import { createReducers } from '@lib/redux';
import { merge } from 'lodash';
import login from 'pages/auth/login';

import {
  loginFail, loginSuccess, logoutSuccess, updatePrivileges
} from './actions';

const initialState = {
  loggedIn: false,
  authUser: null,
  privileges: []
};

const authReducers = [
  {
    on: login,
    reducer(state: any) {
      return {
        ...state,
        login: {
          requesting: false,
          error: null
        }
      };
    }
  },
  {
    on: loginSuccess,
    reducer(state: any, data: any) {
      return {
        ...state,
        loggedIn: true,
        login: {
          requesting: false,
          error: null,
          data: data.payload,
          success: true
        }
      };
    }
  },
  {
    on: loginFail,
    reducer(state: any, data: any) {
      return {
        ...state,
        loggedIn: false,
        login: {
          requesting: false,
          error: data.payload,
          success: false
        }
      };
    }
  },
  {
    on: logoutSuccess,
    reducer(state: any) {
      return {
        ...state,
        logout: {
          success: true
        }
      };
    }
  },
  {
    on: updatePrivileges,
    reducer(state: any, data: any) {
      return {
        ...state,
        privileges: data.payload.data.map((a) => a.privilege)
      };
    }
  }
];

export default merge({}, createReducers('auth', [authReducers], initialState));
