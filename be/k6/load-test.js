import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    flash_sale: {
      executor: 'constant-arrival-rate',
      rate: 1000,
      timeUnit: '1s',
      duration: '2m',
      preAllocatedVUs: 1000,
      maxVUs: 3000,
    },
  },
};

export default function () {
  const userId = `user-${__VU}-${__ITER}`;
  const payload = JSON.stringify({ userId });

  const res = http.post(
    'http://host.docker.internal:3000/sale/product-001',
    payload,
    { headers: { 'Content-Type': 'application/json' } },
  );

  check(res, {
    'status < 500': (r) => r.status < 500,
  });
}
