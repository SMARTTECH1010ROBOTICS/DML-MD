jest.mock('@whiskeysockets/baileys', () => ({
  proto: { WebMessageInfo: { fromObject: jest.fn(), toObject: jest.fn() } },
  delay: jest.fn(),
  getContentType: jest.fn(),
}));
jest.mock('jimp', () => ({}));
jest.mock('human-readable', () => ({ sizeFormatter: () => () => '' }));

const {
  unixTimestampSeconds,
  generateMessageTag,
  processTime,
  getRandom,
  runtime,
  clockString,
  isUrl,
  formatDate,
  jsonformat,
  logic,
  bytesToSize,
  parseMention,
  getTime,
  tanggal,
  getSizeMedia,
} = require('../lib/botFunctions');

describe('botFunctions', () => {
  describe('unixTimestampSeconds', () => {
    it('returns a number', () => {
      expect(typeof unixTimestampSeconds()).toBe('number');
    });

    it('returns seconds (not ms) for a known date', () => {
      const date = new Date('2025-01-01T00:00:00Z');
      expect(unixTimestampSeconds(date)).toBe(Math.floor(date.getTime() / 1000));
    });

    it('returns current time when no argument', () => {
      const before = Math.floor(Date.now() / 1000);
      const result = unixTimestampSeconds();
      const after = Math.floor(Date.now() / 1000);
      expect(result).toBeGreaterThanOrEqual(before);
      expect(result).toBeLessThanOrEqual(after);
    });
  });

  describe('generateMessageTag', () => {
    it('returns a string without epoch', () => {
      const tag = generateMessageTag();
      expect(typeof tag).toBe('string');
      expect(tag.length).toBeGreaterThan(0);
      expect(tag).not.toContain('.--');
    });

    it('appends epoch when provided', () => {
      const tag = generateMessageTag(42);
      expect(tag).toContain('.--42');
    });

    it('does not append epoch for falsy value', () => {
      expect(generateMessageTag(0)).not.toContain('.--');
      expect(generateMessageTag(null)).not.toContain('.--');
      expect(generateMessageTag(undefined)).not.toContain('.--');
    });
  });

  describe('processTime', () => {
    it('returns elapsed seconds', () => {
      const timestamp = Math.floor(Date.now() / 1000) - 10;
      const now = Date.now();
      const result = processTime(timestamp, now);
      expect(result).toBeGreaterThanOrEqual(9);
      expect(result).toBeLessThanOrEqual(11);
    });

    it('returns 0 for same time', () => {
      const now = Date.now();
      const timestamp = now / 1000;
      expect(processTime(timestamp, now)).toBeCloseTo(0, 0);
    });
  });

  describe('getRandom', () => {
    it('returns a string ending with the given extension', () => {
      const result = getRandom('.png');
      expect(result).toMatch(/^\d+\.png$/);
    });

    it('generates different values on multiple calls (probabilistic)', () => {
      const results = new Set(Array.from({ length: 20 }, () => getRandom('.jpg')));
      expect(results.size).toBeGreaterThan(1);
    });

    it('works with empty extension', () => {
      const result = getRandom('');
      expect(result).toMatch(/^\d+$/);
    });
  });

  describe('runtime', () => {
    it('formats seconds only', () => {
      expect(runtime(45)).toBe('45 seconds');
    });

    it('formats single second', () => {
      expect(runtime(1)).toBe('1 second');
    });

    it('formats minutes and seconds', () => {
      expect(runtime(125)).toBe('2 minutes, 5 seconds');
    });

    it('formats hours, minutes, seconds', () => {
      expect(runtime(3661)).toBe('1 hour, 1 minute, 1 second');
    });

    it('formats days', () => {
      expect(runtime(90061)).toBe('1 day, 1 hour, 1 minute, 1 second');
    });

    it('formats multiple days', () => {
      expect(runtime(180000)).toBe('2 days, 2 hours, ');
    });

    it('returns empty string for 0', () => {
      expect(runtime(0)).toBe('');
    });
  });

  describe('clockString', () => {
    it('formats milliseconds to HH:MM:SS', () => {
      expect(clockString(3661000)).toBe('01:01:01');
    });

    it('formats zero', () => {
      expect(clockString(0)).toBe('00:00:00');
    });

    it('handles large values', () => {
      expect(clockString(36000000)).toBe('10:00:00');
    });

    it('handles NaN input', () => {
      expect(clockString(NaN)).toBe('--:--:--');
    });

    it('pads single digits', () => {
      expect(clockString(1000)).toBe('00:00:01');
    });
  });

  describe('isUrl', () => {
    it('matches http URLs', () => {
      expect(isUrl('http://example.com')).toBeTruthy();
    });

    it('matches https URLs', () => {
      expect(isUrl('https://example.com/path?q=1')).toBeTruthy();
    });

    it('returns null for non-URLs', () => {
      expect(isUrl('not a url')).toBeNull();
    });

    it('returns null for empty string', () => {
      expect(isUrl('')).toBeNull();
    });

    it('matches URLs with subdomains', () => {
      expect(isUrl('https://sub.domain.example.com')).toBeTruthy();
    });
  });

  describe('jsonformat', () => {
    it('formats an object as indented JSON', () => {
      expect(jsonformat({ a: 1 })).toBe('{\n  "a": 1\n}');
    });

    it('formats an array', () => {
      expect(jsonformat([1, 2])).toBe('[\n  1,\n  2\n]');
    });

    it('formats a string', () => {
      expect(jsonformat('hello')).toBe('"hello"');
    });

    it('formats null', () => {
      expect(jsonformat(null)).toBe('null');
    });
  });

  describe('logic', () => {
    it('returns matching output', () => {
      expect(logic('b', ['a', 'b', 'c'], [1, 2, 3])).toBe(2);
    });

    it('returns null when no match', () => {
      expect(logic('d', ['a', 'b', 'c'], [1, 2, 3])).toBeNull();
    });

    it('throws when inp and out lengths differ', () => {
      expect(() => logic('a', ['a', 'b'], [1])).toThrow('Input and Output must have same length');
    });

    it('works with deep equality', () => {
      expect(logic({ x: 1 }, [{ x: 1 }, { x: 2 }], ['first', 'second'])).toBe('first');
    });

    it('returns first match for duplicates', () => {
      expect(logic('a', ['a', 'a'], [1, 2])).toBe(1);
    });
  });

  describe('bytesToSize', () => {
    it('returns "0 Bytes" for 0', () => {
      expect(bytesToSize(0)).toBe('0 Bytes');
    });

    it('formats bytes', () => {
      expect(bytesToSize(500)).toBe('500 Bytes');
    });

    it('formats kilobytes', () => {
      expect(bytesToSize(1024)).toBe('1 KB');
    });

    it('formats megabytes', () => {
      expect(bytesToSize(1048576)).toBe('1 MB');
    });

    it('formats gigabytes', () => {
      expect(bytesToSize(1073741824)).toBe('1 GB');
    });

    it('respects decimal places', () => {
      expect(bytesToSize(1500, 1)).toBe('1.5 KB');
    });

    it('clamps negative decimals to 0', () => {
      expect(bytesToSize(1536, -1)).toBe('2 KB');
    });
  });

  describe('parseMention', () => {
    it('extracts mentioned numbers', () => {
      expect(parseMention('@12345')).toEqual(['12345@s.whatsapp.net']);
    });

    it('extracts multiple mentions', () => {
      const result = parseMention('Hello @12345 and @67890');
      expect(result).toEqual(['12345@s.whatsapp.net', '67890@s.whatsapp.net']);
    });

    it('returns empty array for no mentions', () => {
      expect(parseMention('Hello world')).toEqual([]);
    });

    it('returns empty array for empty string', () => {
      expect(parseMention('')).toEqual([]);
    });

    it('returns empty array when called with no args', () => {
      expect(parseMention()).toEqual([]);
    });

    it('ignores short numbers after @', () => {
      expect(parseMention('@123')).toEqual([]);
    });

    it('handles @0 mention', () => {
      expect(parseMention('@0')).toEqual(['0@s.whatsapp.net']);
    });
  });

  describe('getTime', () => {
    it('formats a given date', () => {
      const result = getTime('YYYY', new Date('2025-06-15'));
      expect(result).toBe('2025');
    });

    it('returns a string for default (no date)', () => {
      const result = getTime('HH:mm');
      expect(typeof result).toBe('string');
      expect(result).toMatch(/\d{2}:\d{2}/);
    });
  });

  describe('tanggal', () => {
    it('returns a formatted date string', () => {
      const result = tanggal(new Date('2025-01-15').getTime());
      expect(typeof result).toBe('string');
      expect(result).toContain('2025');
      expect(result).toContain('January');
    });
  });

  describe('formatDate', () => {
    it('returns a locale-formatted date string', () => {
      const result = formatDate(new Date('2025-06-15T12:00:00Z').getTime());
      expect(typeof result).toBe('string');
    });
  });

  describe('getSizeMedia', () => {
    it('resolves for a Buffer', async () => {
      const buf = Buffer.alloc(2048);
      const result = await getSizeMedia(buf);
      expect(result).toBe('2 KB');
    });

    it('rejects for non-http non-buffer input', async () => {
      await expect(getSizeMedia('not-a-url')).rejects.toMatch(/error/);
    });
  });
});
