import { scryptSync, randomBytes } from 'node:crypto';
const pw = process.env.PW; if (!pw) throw new Error('PW missing');
const N = 16384, salt = randomBytes(16);
const h = scryptSync(pw, salt, 64, { N, r: 8, p: 1 });
console.log(`DASH_PASSWORD_HASH=scrypt:${N}:${salt.toString('base64')}:${h.toString('base64')}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('hex')}`);
