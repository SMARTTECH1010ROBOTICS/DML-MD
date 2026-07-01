describe('Env/settings', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.resetModules();
  });

  it('exports default values when env vars are not set', () => {
    delete process.env.SESSION;
    delete process.env.CODE;
    delete process.env.BOTNAME;
    delete process.env.HEROKU_APP_NAME;
    delete process.env.HEROKU_API_KEY;
    delete process.env.DATABASE_URL;

    const settings = require('../Env/settings');
    expect(settings.session).toBe('');
    expect(settings.mycode).toBe('255');
    expect(settings.botname).toBe('DML-MD');
    expect(settings.herokuAppName).toBe('');
    expect(settings.herokuApiKey).toBe('');
    expect(settings.database).toBe('');
  });

  it('reads values from environment variables', () => {
    process.env.SESSION = 'test-session-id';
    process.env.CODE = '1';
    process.env.BOTNAME = 'TestBot';
    process.env.HEROKU_APP_NAME = 'my-app';
    process.env.HEROKU_API_KEY = 'secret-key';
    process.env.DATABASE_URL = 'postgres://localhost/test';

    const settings = require('../Env/settings');
    expect(settings.session).toBe('test-session-id');
    expect(settings.mycode).toBe('1');
    expect(settings.botname).toBe('TestBot');
    expect(settings.herokuAppName).toBe('my-app');
    expect(settings.herokuApiKey).toBe('secret-key');
    expect(settings.database).toBe('postgres://localhost/test');
  });

  it('exports all expected keys', () => {
    const settings = require('../Env/settings');
    expect(settings).toHaveProperty('session');
    expect(settings).toHaveProperty('mycode');
    expect(settings).toHaveProperty('botname');
    expect(settings).toHaveProperty('database');
    expect(settings).toHaveProperty('herokuAppName');
    expect(settings).toHaveProperty('herokuApiKey');
  });
});
