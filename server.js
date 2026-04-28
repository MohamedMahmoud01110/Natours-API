const dotenv = require('dotenv');

dotenv.config({ path: './config.env' });

const mongoose = require('mongoose');
const app = require('./app');

const DB = process.env.DATABASE.replace(
  '<PASSWORD>',
  process.env.DATABASE_PASSWORD,
);
// const DB = process.env.DATABASE_LOCAL;

const port = process.env.PORT || 3000;
mongoose
  .connect(DB)
  .then(() => {
    // eslint-disable-next-line no-console
    console.log('DB connection successful');

    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`Example app listening at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('DB connection error:', err);
  });

process.on('unhandledRejection', (err) => {
  // eslint-disable-next-line no-console
  console.log(err.name, err.message);
  console.log('Unhandled rejection ..');
  app.close(() => {
    process.exit(1); //0 for success 1 for failure
  });
});

process.on('uncaughtException', (err) => {
  // eslint-disable-next-line no-console
  console.log(err.name, err.message);
  console.log('Unhandled exception ..');
  process.exit(1); //0 for success 1 for failure
});
