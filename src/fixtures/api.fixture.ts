import { test as base, expect } from '@playwright/test';
import { BookingClient, type CreatedBooking } from '../api/booking.client';
import { buildBooking } from '../data/booking.factory';

// Public demo account from the restful-booker documentation.
export const apiAdmin = { username: 'admin', password: 'password123' };

interface ApiFixtures {
  bookings: BookingClient;
  token: string;
  /** A booking created for this test only, removed afterwards. */
  booking: CreatedBooking;
}

export const test = base.extend<ApiFixtures>({
  bookings: async ({ request }, use) => use(new BookingClient(request)),
  token: async ({ bookings }, use) => {
    const response = await bookings.auth(apiAdmin.username, apiAdmin.password);
    const { token } = (await response.json()) as { token?: string };
    if (!token) throw new Error('Login to the booking API returned no token');
    await use(token);
  },
  booking: async ({ bookings, token }, use) => {
    const response = await bookings.create(buildBooking());
    expect(response.status()).toBe(200);
    const created = (await response.json()) as CreatedBooking;
    await use(created);
    // The test may have deleted it already, so the result is ignored on purpose.
    await bookings.delete(created.bookingid, token);
  },
});

export { expect };
