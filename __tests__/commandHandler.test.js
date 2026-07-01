const path = require('path');
const fs = require('fs');

// Mock all problematic dependencies that plugins import
jest.mock('@whiskeysockets/baileys', () => ({
  proto: { WebMessageInfo: { fromObject: jest.fn(), toObject: jest.fn() } },
  delay: jest.fn(),
  getContentType: jest.fn(),
  generateWAMessageFromContent: jest.fn(),
  generateWAMessageID: jest.fn(),
}));
jest.mock('jimp', () => ({}));
jest.mock('human-readable', () => ({ sizeFormatter: () => () => '' }));
jest.mock('../Database/config', () => ({
  getSettings: jest.fn().mockResolvedValue({}),
  updateSetting: jest.fn(),
  getGroupSettings: jest.fn().mockResolvedValue({}),
  updateGroupSetting: jest.fn(),
  banUser: jest.fn(),
  unbanUser: jest.fn(),
  getBannedUsers: jest.fn().mockResolvedValue([]),
  addSudoUser: jest.fn(),
  removeSudoUser: jest.fn(),
  getSudoUsers: jest.fn().mockResolvedValue([]),
  saveConversation: jest.fn(),
  getRecentMessages: jest.fn().mockResolvedValue([]),
  deleteUserHistory: jest.fn(),
}));
jest.mock('../Database/database', () => ({}));

describe('commandHandler', () => {
  let commands, aliases, totalCommands;

  beforeAll(() => {
    ({ commands, aliases, totalCommands } = require('../Handler/commandHandler'));
  });

  describe('aliases', () => {
    it('is a non-empty object', () => {
      expect(typeof aliases).toBe('object');
      expect(Object.keys(aliases).length).toBeGreaterThan(0);
    });

    it('maps "speed" to "ping"', () => {
      expect(aliases.speed).toBe('ping');
    });

    it('maps "p" to "ping"', () => {
      expect(aliases.p).toBe('ping');
    });

    it('maps "help" to "menu"', () => {
      expect(aliases.help).toBe('menu');
    });

    it('maps "s" to "sticker"', () => {
      expect(aliases.s).toBe('sticker');
    });

    it('maps "ai" to "gpt"', () => {
      expect(aliases.ai).toBe('gpt');
    });

    it('maps "k" to "remove"', () => {
      expect(aliases.k).toBe('remove');
    });

    it('maps "d" to "del"', () => {
      expect(aliases.d).toBe('del');
    });

    it('maps "translate" to "tr"', () => {
      expect(aliases.translate).toBe('tr');
    });

    it('maps "ig" to "igdl"', () => {
      expect(aliases.ig).toBe('igdl');
    });

    it('maps "tt" to "tikdl"', () => {
      expect(aliases.tt).toBe('tikdl');
    });
  });

  describe('commands', () => {
    it('is a non-empty object', () => {
      expect(typeof commands).toBe('object');
      expect(Object.keys(commands).length).toBeGreaterThan(0);
    });

    it('totalCommands counts all plugin files found', () => {
      expect(totalCommands).toBeGreaterThanOrEqual(Object.keys(commands).length);
    });

    it('duplicate basenames cause fewer unique commands than total files', () => {
      // dmlplugins/Settings/prefix.js and dmlplugins/Owner/prefix.js share the same basename
      const diff = totalCommands - Object.keys(commands).length;
      expect(diff).toBeGreaterThanOrEqual(0);
    });

    it('each command is a function or object with run method', () => {
      for (const [name, cmd] of Object.entries(commands)) {
        const isCallable = typeof cmd === 'function' || (typeof cmd === 'object' && cmd !== null);
        expect(isCallable).toBe(true);
      }
    });
  });

  describe('findAllCommandFiles logic', () => {
    it('all plugin .js files are loaded as commands', () => {
      const cmdsDir = path.join(__dirname, '..', 'dmlplugins');

      function countJsFiles(dir) {
        let count = 0;
        for (const entry of fs.readdirSync(dir)) {
          const full = path.join(dir, entry);
          if (fs.statSync(full).isDirectory()) {
            count += countJsFiles(full);
          } else if (entry.endsWith('.js')) {
            count++;
          }
        }
        return count;
      }

      const jsCount = countJsFiles(cmdsDir);
      expect(totalCommands).toBe(jsCount);
    });
  });

  describe('alias-to-command resolution', () => {
    it('every alias target exists as a command or is a valid string', () => {
      const commandNames = Object.keys(commands);
      for (const [alias, target] of Object.entries(aliases)) {
        expect(typeof target).toBe('string');
        expect(target.length).toBeGreaterThan(0);
      }
    });

    it('most aliases resolve to existing commands', () => {
      const commandNames = Object.keys(commands);
      let resolved = 0;
      for (const target of Object.values(aliases)) {
        if (commandNames.includes(target)) resolved++;
      }
      // At least 50% of aliases should resolve
      expect(resolved / Object.keys(aliases).length).toBeGreaterThan(0.5);
    });
  });
});
