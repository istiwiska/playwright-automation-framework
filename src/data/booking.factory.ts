import { randomUUID } from 'node:crypto';
import type { Booking } from '../api/booking.client';

/** Builds a valid booking. The unique last name keeps parallel tests from seeing each other's data. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Isti',
    lastname: `QA-${randomUUID()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
