# Candy Store website

The website of the Candy Store: customers browse sweets, build their own candy and place orders, and employees manage orders and stock. It is a React single-page app that gets all its data from the [Candy Store API](https://github.com/mauricioambrosio/candystore).

**Live site:** https://candystore.mtcambrosio.com

## Features

**Everyone**
- Browse the menu, with average ratings
- Read product reviews
- Build a custom candy by choosing flavors
- Keep a cart, which is saved in the browser

**Customers**
- Register, log in and edit their profile
- Place orders, paid in cash on delivery
- See and cancel their own orders
- Review products

**Employees**
- See sales statistics as charts
- Process, cancel and reopen orders
- Add, edit, delete and restore products and flavors

## Built with

- [React 17](https://react.dev) and React Router 5, built with Create React App (`react-scripts` 5)
- [Redux Toolkit](https://redux-toolkit.js.org), with `redux-persist` to keep data in the browser
- Bootstrap 4, Ant Design and Material UI
- Axios for API requests, and Joi for form validation
- Jest and React Testing Library

## Getting started

You need [Node.js 22](https://nodejs.org) and a running copy of the [API](https://github.com/mauricioambrosio/candystore).

1. Get the code and install the packages:

   ```
   git clone https://github.com/mauricioambrosio/candystore-frontend.git
   cd candystore-frontend
   npm install
   ```

2. Create a file named `.env.development`:

   ```
   REACT_APP_API_URL=http://localhost:3000/api
   PORT=3001
   ```

3. Start the API on port 3000, then the website:

   ```
   npm start
   ```

4. Open http://localhost:3001.

To log in as an employee, turn on **Employee?** on the login page. Employee accounts are created through the API by an admin; the Register page only creates customers.

## Configuration

| Variable | Needed | What it does |
|---|---|---|
| `REACT_APP_API_URL` | Yes | Address of the API, ending in `/api` |
| `PORT` | No | Port for `npm start`. Use 3001, because the API uses 3000 |

- `npm start` reads `.env.development`, and `npm run build` reads `.env.production`. Neither is in git; `.env.example` shows what they contain.
- The API address is written into the site when it is built. After changing it, build again.
- Visitors can read every `REACT_APP_` value, so never put a secret in one.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the site for development and reloads it when you save |
| `npm test` | Runs the tests and repeats them when files change |
| `npm run build` | Creates the production site in `build/` |
| `node server.js` | Serves `build/` at http://localhost:3001 |

To run the tests once, set `CI=true` first.

## Project structure

```
public/              Page template, icons and images
src/
  App.js             Pages and their addresses
  components/        One file per page or card
    common/          Shared inputs and the base form with validation
  store/             Redux: login, cart, products, flavors, orders, reviews
    middleware/      Sends API requests and handles expired logins
    services/        Axios setup and small helpers
server.js, Procfile  Serve the production build on Heroku
```

Pages do not call the API directly. They dispatch an action from `src/store/`, and `src/store/middleware/api.js` sends the request.

## Deployment

| API | Address |
|---|---|
| In use for now | `https://candystore-api-mbeua-dad3fecac6ec.herokuapp.com/api` |
| Original | `https://candystore-backend-api.herokuapp.com/api` |

### Static hosting, such as Hostinger

The live site is hosted this way, and it is uploaded by hand: merging to `master` does not update it.

1. Set `REACT_APP_API_URL` in `.env.production`.
2. Run `npm run build`.
3. Upload everything **inside** `build/` to the site's folder, and keep the `.htaccess` file already there.

Addresses such as `/products` exist only inside the app, so the host must answer them with `index.html`. On a new Apache-style host, this `.htaccess` does that:

```
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```

### Heroku

`Procfile` and `server.js` are ready for Heroku. Set the API address **before** the first deploy, because Heroku builds the site during the deploy:

```
heroku login
heroku create <app-name> --remote <remote-name> --buildpack heroku/nodejs
heroku config:set REACT_APP_API_URL=https://<api-app>.herokuapp.com/api --remote <remote-name>
git push <remote-name> <branch>:main
```

To deploy to more than one account, use a different `<remote-name>` for each.
