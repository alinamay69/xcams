### Overview

xCams is a live stream platform with nodejs for BE, react js for FE, ant media as media stream server.

Struture

- `api`: provides application restful apis, and manage application business
- `user`: the website for end user, model, studio to acccess
- `admin`: the management website for administrator

### Author
- Sales: contact@adent.io
- Technical: tuong.tran@outlook.com

### Contact
- Email: `contact@adent.io`

## Setup

### API

1. Go to api folder, create .env file from `config-example > api.env`
2. Replace with our configuration
3. Run `yarn` to install dependecies. Your `NODE_ENV` should be empty to `development` to install both dependencies and devDependencies
4. Run `yarn start:dev` for dev env or `yarn build && yarn start` from prod env

### User

1. Go to user folder, create .env file from `config-example > user.env`
2. Replace with our configuration
3. Run `yarn` to install dependecies. Your `NODE_ENV` should be empty to `development` to install both dependencies and devDependencies
4. Run `yarn dev` for dev env or `yarn build && yarn start` from prod env

### Admin

1. Go to admin folder, create .env file from `config-example > admin.env`
2. Replace with our configuration
3. Run `yarn` to install dependecies. Your `NODE_ENV` should be empty to `development` to install both dependencies and devDependencies
4. Run `yarn dev` for dev env or `yarn build && yarn start` from prod env

## Change logs

## Stream Goals

1. Settings: Models can set goals that will be activated on all their streams in `live page`.
   The celebratory actions and number of milestones can be altered during a stream as well.
2. Goal Window: Goals can be checked below the stream window, in an expandable space.
   Only the next goal and the reward associated shows up in the visible space; others show in the expanded view.
3. Promoting Goals: he goals get published in the chat room at the beginning of a stream as well as when a new user joins.
   Once a milestone is reached, the same will get published in chat as well.

- Check our `wiki`

### Features

- 21/08/2021. Add ghost mode feature
- description: When the user turns on ghost mode in the edit profile page, the display name will be 'Anonymous'
- Check our `wiki`

- Add model analysis page in Profile Menu -> Statistical. Please check this url -> https://prnt.sc/5YPz01SR3z3x
- Add Graph Monthly Trends page in Profile Menu. Please check this url -> https://prnt.sc/dPoa1XbKO5pp

1. Graph comparing total tips & total stream time
2. Graph total earnings
3. Graph total number of new PPV items uploaded every month
- Check our `wiki`
