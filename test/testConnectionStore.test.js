process.env.NODE_ENV = 'test';

const tcStore = require('../src/utils/shared/testConnectionStore');

describe('utils/shared/testConnectionStore', () => {
  afterEach(() => {
    // clean up any keys created during a test
    ['s1', 's2', 's3'].forEach(k => tcStore.remove(k));
  });

  test('set then get returns the stored data (without internal _createdAt)', () => {
    tcStore.set('s1', { client_secret: 'shh', state: 'st', nonce: 'no' });
    const out = tcStore.get('s1');
    expect(out).toEqual({ client_secret: 'shh', state: 'st', nonce: 'no' });
    expect(out._createdAt).toBeUndefined();
  });

  test('get returns null for a missing key', () => {
    expect(tcStore.get('does-not-exist')).toBeNull();
  });

  test('consume returns the data then removes it (single-use)', () => {
    tcStore.set('s2', { code_verifier: 'cv' });
    expect(tcStore.consume('s2')).toEqual({ code_verifier: 'cv' });
    // second consume/get finds nothing
    expect(tcStore.consume('s2')).toBeNull();
    expect(tcStore.get('s2')).toBeNull();
  });

  test('remove deletes an entry', () => {
    tcStore.set('s3', { a: 1 });
    expect(tcStore.remove('s3')).toBe(true);
    expect(tcStore.get('s3')).toBeNull();
  });

  test('expired entries are not returned (TTL)', () => {
    jest.useFakeTimers();
    try {
      tcStore.set('s1', { v: 'x' });
      // advance 11 minutes (TTL is 10)
      jest.advanceTimersByTime(11 * 60 * 1000);
      expect(tcStore.get('s1')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
