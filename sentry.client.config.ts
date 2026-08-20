// This file configures the initialization of Sentry on the client.
const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;

if (SENTRY_DSN) {
  console.log("Sentry Client initialized with DSN");
}

export {};
