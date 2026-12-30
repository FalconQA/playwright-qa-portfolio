import { type APIRequestContext, expect, test } from '@playwright/test';
import { type Booking, buildBooking } from '../../data/booking';

// Public demo credentials from the Restful Booker documentation.
const CREDENTIALS = { username: 'admin', password: 'password123' };

async function createBooking(request: APIRequestContext, booking: Booking): Promise<number> {
  const response = await request.post('/booking', { data: booking });
  expect(response.status()).toBe(200);
  return (await response.json()).bookingid;
}

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', { data: CREDENTIALS });
  const { token } = await response.json();
  expect(token, 'auth token').toBeTruthy();
  return token;
}

// Every test creates its own booking, so tests can run in parallel and in any order.
test.describe('Booking API', () => {
  test('a created booking can be read back unchanged', async ({ request }) => {
    const booking = buildBooking({ firstname: 'Ana', totalprice: 275 });
    const id = await createBooking(request, booking);

    const response = await request.get(`/booking/${id}`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(booking);
  });

  test('PATCH changes only the fields that were sent', async ({ request }) => {
    const booking = buildBooking();
    const id = await createBooking(request, booking);
    const token = await getToken(request);

    const response = await request.patch(`/booking/${id}`, {
      headers: { Cookie: `token=${token}` },
      data: { totalprice: 99 },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...booking, totalprice: 99 });
  });

  test('DELETE without a token is refused and the booking stays', async ({ request }) => {
    const id = await createBooking(request, buildBooking());

    const response = await request.delete(`/booking/${id}`);
    expect(response.status()).toBe(403);

    expect((await request.get(`/booking/${id}`)).status()).toBe(200);
  });

  test('a deleted booking can no longer be read', async ({ request }) => {
    const id = await createBooking(request, buildBooking());
    const token = await getToken(request);

    const response = await request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
    expect(response.status()).toBe(201);

    expect((await request.get(`/booking/${id}`)).status()).toBe(404);
  });

  test('a booking without a first name returns 400', async ({ request }) => {
    // Known bug: the API answers 500. test.fail() keeps the correct expectation in the suite
    // and reports a failure as soon as the bug is fixed, so this line can be removed.
    test.fail();
    const { firstname: _firstname, ...incomplete } = buildBooking();

    const response = await request.post('/booking', { data: incomplete });
    expect(response.status()).toBe(400);
  });
});
