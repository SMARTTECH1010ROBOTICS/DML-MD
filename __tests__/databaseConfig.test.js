jest.mock('pg', () => {
  const mockClient = {
    query: jest.fn().mockResolvedValue({ rows: [] }),
    release: jest.fn(),
  };
  const mockPool = {
    connect: jest.fn().mockResolvedValue(mockClient),
    query: jest.fn().mockResolvedValue({ rows: [] }),
  };
  return { Pool: jest.fn(() => mockPool), __mockPool: mockPool, __mockClient: mockClient };
});

const { Pool, __mockPool: pool, __mockClient: client } = require('pg');

const {
  getSettings,
  updateSetting,
  getGroupSettings,
  updateGroupSetting,
  banUser,
  unbanUser,
  getBannedUsers,
  addSudoUser,
  removeSudoUser,
  getSudoUsers,
  saveConversation,
  getRecentMessages,
  deleteUserHistory,
} = require('../Database/config');

describe('Database config', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getSettings', () => {
    it('returns parsed settings with booleans', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          { key: 'autoview', value: 'true' },
          { key: 'anticall', value: 'false' },
          { key: 'prefix', value: '.' },
          { key: 'antilink', value: 'delete' },
        ],
      });

      const settings = await getSettings();
      expect(settings.autoview).toBe(true);
      expect(settings.anticall).toBe(false);
      expect(settings.prefix).toBe('.');
      expect(settings.antilink).toBe('delete');
    });

    it('returns empty object on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('DB down'));
      const settings = await getSettings();
      expect(settings).toEqual({});
    });
  });

  describe('updateSetting', () => {
    it('stores boolean as string', async () => {
      await updateSetting('autoview', true);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO settings'),
        ['autoview', 'true']
      );
    });

    it('stores false as "false"', async () => {
      await updateSetting('anticall', false);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO settings'),
        ['anticall', 'false']
      );
    });

    it('stores string values directly', async () => {
      await updateSetting('prefix', '!');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO settings'),
        ['prefix', '!']
      );
    });

    it('does not throw on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      await expect(updateSetting('key', 'val')).resolves.toBeUndefined();
    });
  });

  describe('getGroupSettings', () => {
    it('returns group-specific settings when found', async () => {
      // First call: getSettings (called internally)
      pool.query
        .mockResolvedValueOnce({ rows: [{ key: 'antidelete', value: 'false' }] })
        .mockResolvedValueOnce({
          rows: [{
            jid: 'group@g.us',
            antidelete: true,
            gcpresence: true,
            events: false,
            antidemote: false,
            antipromote: true,
          }],
        });

      const gs = await getGroupSettings('group@g.us');
      expect(gs.antidelete).toBe(true);
      expect(gs.gcpresence).toBe(true);
      expect(gs.antipromote).toBe(true);
    });

    it('falls back to defaults when group not found', async () => {
      pool.query
        .mockResolvedValueOnce({ rows: [{ key: 'antidelete', value: 'true' }] })
        .mockResolvedValueOnce({ rows: [] });

      const gs = await getGroupSettings('unknown@g.us');
      expect(gs.gcpresence).toBe(false);
      expect(gs.events).toBe(false);
      expect(gs.antidemote).toBe(false);
      expect(gs.antipromote).toBe(false);
    });

    it('returns defaults on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      const gs = await getGroupSettings('err@g.us');
      expect(gs.antidelete).toBe(true);
      expect(gs.gcpresence).toBe(false);
    });
  });

  describe('updateGroupSetting', () => {
    it('calls query with correct jid and value', async () => {
      await updateGroupSetting('group@g.us', 'gcpresence', true);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO group_settings'),
        ['group@g.us', true]
      );
    });

    it('does not throw on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      await expect(updateGroupSetting('g', 'k', 'v')).resolves.toBeUndefined();
    });
  });

  describe('banUser / unbanUser / getBannedUsers', () => {
    it('banUser calls INSERT', async () => {
      await banUser('123');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO banned_users'),
        ['123']
      );
    });

    it('unbanUser calls DELETE', async () => {
      await unbanUser('123');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM banned_users'),
        ['123']
      );
    });

    it('getBannedUsers returns list of numbers', async () => {
      pool.query.mockResolvedValueOnce({ rows: [{ num: '111' }, { num: '222' }] });
      const users = await getBannedUsers();
      expect(users).toEqual(['111', '222']);
    });

    it('getBannedUsers returns empty array on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      expect(await getBannedUsers()).toEqual([]);
    });
  });

  describe('addSudoUser / removeSudoUser / getSudoUsers', () => {
    it('addSudoUser calls INSERT', async () => {
      await addSudoUser('999');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO sudo_users'),
        ['999']
      );
    });

    it('removeSudoUser calls DELETE', async () => {
      await removeSudoUser('999');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM sudo_users'),
        ['999']
      );
    });

    it('getSudoUsers returns list', async () => {
      pool.query.mockResolvedValueOnce({ rows: [{ num: 'a' }, { num: 'b' }] });
      expect(await getSudoUsers()).toEqual(['a', 'b']);
    });

    it('getSudoUsers returns empty array on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      expect(await getSudoUsers()).toEqual([]);
    });
  });

  describe('saveConversation / getRecentMessages / deleteUserHistory', () => {
    it('saveConversation calls INSERT', async () => {
      await saveConversation('user1', 'user', 'hello');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO conversation_history'),
        ['user1', 'user', 'hello']
      );
    });

    it('getRecentMessages returns rows', async () => {
      pool.query.mockResolvedValueOnce({
        rows: [
          { role: 'user', message: 'hi' },
          { role: 'bot', message: 'hello' },
        ],
      });
      const msgs = await getRecentMessages('user1');
      expect(msgs).toHaveLength(2);
      expect(msgs[0].role).toBe('user');
    });

    it('getRecentMessages returns empty on error', async () => {
      pool.query.mockRejectedValueOnce(new Error('fail'));
      expect(await getRecentMessages('x')).toEqual([]);
    });

    it('deleteUserHistory calls DELETE', async () => {
      await deleteUserHistory('user1');
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM conversation_history'),
        ['user1']
      );
    });
  });
});
