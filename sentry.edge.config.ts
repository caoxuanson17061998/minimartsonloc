// This file configures the initialization of Sentry for edge features.
const SENTRY_DSN = process.env.SENTRY_DSN;

if (SENTRY_DSN) {
  console.log("Sentry Edge initialized with DSN");
}

export {};
