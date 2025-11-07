/* eslint-disable no-param-reassign */
import { MongoDBAdapter } from '@next-auth/mongodb-adapter';
import { authService } from '@services/auth.service';
import Cookies from 'cookies';
// export default NextAuth(authOptions);
// This approach is taken from https://github.com/vercel/next.js/tree/canary/examples/with-mongodb
import { MongoClient } from 'mongodb';
import type { NextApiRequest, NextApiResponse } from 'next';
import NextAuth from 'next-auth';
import FacebookProvider from 'next-auth/providers/facebook';
import GoogleProvider from 'next-auth/providers/google';
import TwitterProvider from 'next-auth/providers/twitter';

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
const options = {};

let client;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// Export a module-scoped MongoClient promise. By doing this in a
// separate module, the client can be shared across functions.

export default async function auth(req: NextApiRequest, res: NextApiResponse) {
  // Do whatever you want here, before the request is passed down to `NextAuth`
  client = new MongoClient(uri, options);
  await client.connect();
  // db.cco
  // console.log(db);
  const db = client.db();
  const googleClientId = await db.collection('settings').findOne({ key: 'googleClientId' });
  const googleClientSecret = await db.collection('settings').findOne({ key: 'googleClientSecret' });

  const twitterClientId = await db.collection('settings').findOne({ key: 'twitterClientId' });
  const twitterClientSecret = await db.collection('settings').findOne({ key: 'twitterClientSecret' });

  const facebookAppId = await db.collection('settings').findOne({ key: 'facebookAppId' });
  const facebookAppSecret = await db.collection('settings').findOne({ key: 'facebookAppSecret' });

  // eslint-disable-next-line no-return-await
  return await NextAuth(req, res, {
    providers: [
      GoogleProvider({
        clientId: googleClientId?.value || process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: googleClientSecret?.value || process.env.GOOGLE_CLIENT_SECRET as string
      }),
      TwitterProvider({
        clientId: twitterClientId?.value,
        clientSecret: twitterClientSecret?.value,
        version: '2.0' // opt-in to Twitter OAuth 2.0
      }),
      FacebookProvider({
        clientId: facebookAppId?.value,
        clientSecret: facebookAppSecret?.value
      })
    ],
    pages: {
      signIn: '/auth/login'
    },
    adapter: MongoDBAdapter(clientPromise, {
      collections: {
        Users: 'nextauthusers',
        Accounts: 'nextauthaccounts'
      }
    }),
    session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
    callbacks: {
      signIn: async ({ account, user }) => {
        if (!account.access_token) return false;

        try {
          const { source } = JSON.parse(req.cookies.nextauth);
          const { data } = account.provider === 'twitter' && await fetch('https://api.twitter.com/2/users/me', {
            headers: { Authorization: `Bearer ${account.access_token}` }
          }).then((resp) => resp.json());

          await authService.callback({
            key: user.email || data.username,
            id: user.id,
            source,
            name: user.name,
            account,
            provider: account.provider
          });

          const cookies = new Cookies(req, res);
          cookies.set('key', user.email || data.username, {
            httpOnly: false
          });
          cookies.set('provider', account.provider, {
            httpOnly: false
          });

          return true;
        } catch (e) {
          // eslint-disable-next-line no-console
          return false;
        }
      },
      async jwt({
        token, account
      }) {
        if (account) {
          token.accessToken = account.access_token;
        }

        return token;
      },
      session: async ({ session, token }: any) => {
        session.token = token.accessToken;
        session.key = token.key;
        session.user = token.user;
        return session;
      }
    },
    secret: process.env.NEXTAUTH_SECRET
  });
}
