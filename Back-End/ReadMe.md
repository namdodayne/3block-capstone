# BackEnd 3block.systems

## Optional dependencies

`pm2` (used by `npm start`) and `puppeteer` (used by `takeScreenShot.js`) are `optionalDependencies`. The Docker image skips them (`npm ci --omit=dev --omit=optional`) and runs plain `node index.js`. A normal `npm install` still installs them.
