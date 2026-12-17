import { apiAdmin, expect, test } from '../../src/fixtures/api.fixture';

test.describe('POST /auth', () => {
  test('valid credentials return a token', { tag: '@smoke' }, async ({ bookings }) => {
    const response = await bookings.auth(apiAdmin.username, apiAdmin.password);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ token: expect.stringMatching(/^[a-z0-9]+$/) });
  });

  test('wrong password returns no token', async ({ bookings }) => {
    const response = await bookings.auth(apiAdmin.username, 'wrong-password');
    // Known API quirk: the status is 200, not 401. See "API quirks" in the README.
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ reason: 'Bad credentials' });
  });
});
