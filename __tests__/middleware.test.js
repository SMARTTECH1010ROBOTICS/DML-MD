const middleware = require('../utility/botUtil/middleware');
const Ownermiddleware = require('../utility/botUtil/Ownermiddleware');
const linkMiddleware = require('../utility/botUtil/linkMiddleware');

function createMockMessage(overrides = {}) {
  return {
    isGroup: true,
    reply: jest.fn(),
    ...overrides,
  };
}

describe('middleware (group + admin + botAdmin)', () => {
  it('rejects private chat messages', async () => {
    const m = createMockMessage({ isGroup: false });
    const next = jest.fn();
    await middleware({ m, isAdmin: true, isBotAdmin: true }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('Group Only');
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects non-admin users', async () => {
    const m = createMockMessage({ isGroup: true });
    const next = jest.fn();
    await middleware({ m, isAdmin: false, isBotAdmin: true }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('Admin Required');
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects when bot is not admin', async () => {
    const m = createMockMessage({ isGroup: true });
    const next = jest.fn();
    await middleware({ m, isAdmin: true, isBotAdmin: false }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('Bot Admin Required');
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next when all checks pass', async () => {
    const m = createMockMessage({ isGroup: true });
    const next = jest.fn();
    await middleware({ m, isAdmin: true, isBotAdmin: true }, next);

    expect(m.reply).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('Ownermiddleware', () => {
  it('rejects non-owner users', async () => {
    const m = createMockMessage();
    const next = jest.fn();
    await Ownermiddleware({ m, Owner: false }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('OWNER COMMAND');
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next for owner', async () => {
    const m = createMockMessage();
    const next = jest.fn();
    await Ownermiddleware({ m, Owner: true }, next);

    expect(m.reply).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('linkMiddleware', () => {
  it('rejects private chat messages', async () => {
    const m = createMockMessage({ isGroup: false });
    const next = jest.fn();
    await linkMiddleware({ m, isBotAdmin: true }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('Group Only');
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects when bot is not admin', async () => {
    const m = createMockMessage({ isGroup: true });
    const next = jest.fn();
    await linkMiddleware({ m, isBotAdmin: false }, next);

    expect(m.reply).toHaveBeenCalledTimes(1);
    expect(m.reply.mock.calls[0][0]).toContain('Admin Required');
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next when group and bot is admin', async () => {
    const m = createMockMessage({ isGroup: true });
    const next = jest.fn();
    await linkMiddleware({ m, isBotAdmin: true }, next);

    expect(m.reply).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});
