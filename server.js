// serves the production build (npm run build), used on Heroku through the Procfile
const path = require("path");
const express = require("express");

const build = path.join(__dirname, "build");
const app = express();
app.disable("x-powered-by");

// file names in static/ contain a hash, so browsers can keep them
app.use(
  "/static",
  express.static(path.join(build, "static"), {
    immutable: true,
    maxAge: "1y",
    fallthrough: false,
  })
);

// everything else is checked again on each visit, so a new release shows up right away
app.use(express.static(build, { maxAge: 0 }));

// page addresses such as /products are handled by the app itself
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Listening on port ${port}...`));
