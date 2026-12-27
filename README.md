# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3001](http://localhost:3001) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Deploy to Heroku

The same code can run in more than one Heroku account. Nothing in it belongs to one account: `server.js` serves the build, `Procfile` starts it, and the API address comes from a config variable.

For each account:

```
heroku login
heroku create <app-name> --remote <remote-name> --buildpack heroku/nodejs
heroku config:set REACT_APP_API_URL=https://<api-app>.herokuapp.com/api --remote <remote-name>
git push <remote-name> <branch>:main
```

- Use a different `<remote-name>` for each account, for example `heroku-second`. `heroku login` switches the active account; run it again before pushing to the other one.
- `REACT_APP_API_URL` is required, and must be set before the first deploy. The `.env` files are not in git, so without it the built site has no API address and every request fails.
- API addresses:
  - In use for now: `https://candystore-api-mbeua-dad3fecac6ec.herokuapp.com/api`
  - Original, in the repository owner's account: `https://candystore-backend-api.herokuapp.com/api`
- The address is written into the build. After changing it, deploy again; a restart is not enough.
- Everything in a `REACT_APP_` variable is visible to visitors, so never put a secret there.
- An app that already uses another buildpack also starts with this `Procfile`. Check its buildpacks (`heroku buildpacks`) before deploying there.

On a new copy of the project, create `.env.development` and `.env.production` from `.env.example`.

To try the production build on your computer: `npm run build`, then `node server.js`, then open http://localhost:3001.
