import type { Booking, CreatedBooking } from '../../src/api/booking.client';
import { buildBooking } from '../../src/data/booking.factory';
import { expect, test } from '../../src/fixtures/api.fixture';

test.describe('Booking API', () => {
  test('created booking can be read back unchanged', { tag: '@smoke' }, async ({ bookings, token }) => {
    const payload = buildBooking();
    const response = await bookings.create(payload);
    expect(response.status()).toBe(200);

    const { bookingid, booking } = (await response.json()) as CreatedBooking;
    expect(booking).toEqual(payload);

    const stored = await bookings.get(bookingid);
    expect(stored.status()).toBe(200);
    expect(await stored.json()).toEqual(payload);

    await bookings.delete(bookingid, token);
  });

  test('search by name finds the booking', async ({ bookings, booking }) => {
    const { firstname, lastname } = booking.booking;
    const response = await bookings.findByName(firstname, lastname);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([{ bookingid: booking.bookingid }]);
  });

  test('PUT replaces the whole booking', async ({ bookings, booking, token }) => {
    const replacement = buildBooking({ totalprice: 999, depositpaid: false });
    const response = await bookings.update(booking.bookingid, replacement, token);
    expect(response.status()).toBe(200);

    const stored = (await (await bookings.get(booking.bookingid)).json()) as Booking;
    expect(stored).toEqual(replacement);
  });

  test('PATCH changes only the field that was sent', async ({ bookings, booking, token }) => {
    const response = await bookings.patch(booking.bookingid, { totalprice: 275 }, token);
    expect(response.status()).toBe(200);

    const stored = (await (await bookings.get(booking.bookingid)).json()) as Booking;
    expect(stored).toEqual({ ...booking.booking, totalprice: 275 });
  });

  test('deleted booking is gone', async ({ bookings, booking, token }) => {
    const response = await bookings.delete(booking.bookingid, token);
    expect(response.status()).toBe(201);
    expect((await bookings.get(booking.bookingid)).status()).toBe(404);
  });

  test('changes without a token are forbidden and leave the data intact', async ({ bookings, booking }) => {
    const { bookingid } = booking;
    expect((await bookings.update(bookingid, buildBooking())).status()).toBe(403);
    expect((await bookings.patch(bookingid, { totalprice: 1 })).status()).toBe(403);
    expect((await bookings.delete(bookingid)).status()).toBe(403);

    expect(await (await bookings.get(bookingid)).json()).toEqual(booking.booking);
  });

  for (const field of ['firstname', 'lastname', 'totalprice', 'depositpaid'] as const) {
    test(`booking without ${field} is not created`, async ({ bookings }) => {
      const payload: Partial<Booking> = buildBooking();
      delete payload[field];
      const response = await bookings.create(payload);
      // Known API quirk: the status is 500, not 400. See "API quirks" in the README.
      expect(response.status()).toBe(500);
    });
  }
});
