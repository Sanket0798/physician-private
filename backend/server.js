const app = require('./src/app');
const ngrok = require('@ngrok/ngrok');
const { logServerStart } = require('./src/middleware/apiLogger');

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  logServerStart(PORT);
});

// ngrok.connect({ addr: 8080, authtoken_from_env: true })
//   .then(listener => console.log(`Ingress established at: ${listener.url()}`));
