// load a page of the site from outside of the components.
// the short wait lets redux-persist save the store first, and makes this redirect
// win over the ones components do when a request fails
export function redirectTo(path) {
  setTimeout(() => {
    window.location.assign(path);
  }, 10);
}
