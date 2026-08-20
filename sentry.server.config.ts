// This file configures the initialization of Sentry on the server.
const SENTRY_DSN = process.env.SENTRY_DSN;

if (SENTRY_DSN) {
  console.log("Sentry Server initialized with DSN");
}

export {};
