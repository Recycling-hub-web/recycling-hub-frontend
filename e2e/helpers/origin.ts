/**
 * The app under test. Defaults to the dev server on :3000; set
 * E2E_BASE_URL to run against another one. Specs that set cookies
 * directly use this so the cookie lands on the right host.
 */
const APP_ORIGIN = process.env.E2E_BASE_URL ?? 'http://localhost:3000';

export { APP_ORIGIN };
