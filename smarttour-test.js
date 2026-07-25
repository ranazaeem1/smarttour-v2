import http from 'k6/http';
import { sleep, check } from 'k6';

export let options = {
  vus: 10,
  duration: '30s',
};

export default function() {
  let res1 = http.get('https://smarttour-v2.vercel.app/');
  check(res1, { 'homepage 200': (r) => r.status === 200 });

  let res2 = http.get('https://smarttour-v2.vercel.app/tours', { redirects: 5 });
  check(res2, { 'tours 200': (r) => r.status === 200 });

  let res3 = http.get('https://smarttour-v2.vercel.app/login', { redirects: 5 });
  check(res3, { 'login 200': (r) => r.status === 200 });

  sleep(1);
}
