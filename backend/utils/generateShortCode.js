// Cryptographically random short codes without look-alike characters (0/O, 1/l/I).
import { randomInt } from 'node:crypto';

const ALPHABET = '23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
export const generateShortCode = (length = 7) =>
  Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
