const path = require('node:path');

require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
});

const { createApp } = require('./app');

const port = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(port, () => {
  console.log(`Try-on API listening on http://localhost:${port}`);
});
