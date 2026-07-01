const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, '../message_data');

const { loadChatData, saveChatData, cleanupOldMessages } = require('../lib/Store');

describe('Store', () => {
  const testJid = '__test_jid__';
  const testMsgId = '__test_msg__';
  const chatDir = path.join(baseDir, testJid);
  const chatFile = path.join(chatDir, `${testMsgId}.json`);

  afterEach(() => {
    // Clean up test files
    try {
      if (fs.existsSync(chatFile)) fs.unlinkSync(chatFile);
      if (fs.existsSync(chatDir)) fs.rmdirSync(chatDir);
    } catch (e) {
      // ignore
    }
  });

  describe('loadChatData', () => {
    it('returns empty array when file does not exist', () => {
      expect(loadChatData('nonexistent_jid', 'nonexistent_msg')).toEqual([]);
    });

    it('returns parsed data when file exists', () => {
      fs.mkdirSync(chatDir, { recursive: true });
      const data = [{ role: 'user', message: 'hello' }];
      fs.writeFileSync(chatFile, JSON.stringify(data));

      expect(loadChatData(testJid, testMsgId)).toEqual(data);
    });

    it('returns empty array for malformed JSON', () => {
      fs.mkdirSync(chatDir, { recursive: true });
      fs.writeFileSync(chatFile, '{ broken json');

      expect(loadChatData(testJid, testMsgId)).toEqual([]);
    });
  });

  describe('saveChatData', () => {
    it('creates directory and saves data', () => {
      const data = [{ role: 'bot', message: 'hi' }];
      saveChatData(testJid, testMsgId, data);

      expect(fs.existsSync(chatFile)).toBe(true);
      const saved = JSON.parse(fs.readFileSync(chatFile, 'utf8'));
      expect(saved).toEqual(data);
    });

    it('overwrites existing data', () => {
      saveChatData(testJid, testMsgId, [{ a: 1 }]);
      saveChatData(testJid, testMsgId, [{ a: 2 }]);

      const saved = JSON.parse(fs.readFileSync(chatFile, 'utf8'));
      expect(saved).toEqual([{ a: 2 }]);
    });
  });

  describe('cleanupOldMessages', () => {
    it('removes files older than maxAgeMs', () => {
      fs.mkdirSync(chatDir, { recursive: true });
      fs.writeFileSync(chatFile, '[]');

      // Set mtime to 48 hours ago
      const oldTime = new Date(Date.now() - 48 * 60 * 60 * 1000);
      fs.utimesSync(chatFile, oldTime, oldTime);

      cleanupOldMessages(24 * 60 * 60 * 1000);

      expect(fs.existsSync(chatFile)).toBe(false);
    });

    it('keeps recent files', () => {
      fs.mkdirSync(chatDir, { recursive: true });
      fs.writeFileSync(chatFile, '[]');

      cleanupOldMessages(24 * 60 * 60 * 1000);

      expect(fs.existsSync(chatFile)).toBe(true);
    });

    it('removes empty directories after cleanup', () => {
      fs.mkdirSync(chatDir, { recursive: true });
      fs.writeFileSync(chatFile, '[]');

      const oldTime = new Date(Date.now() - 48 * 60 * 60 * 1000);
      fs.utimesSync(chatFile, oldTime, oldTime);

      cleanupOldMessages(24 * 60 * 60 * 1000);

      expect(fs.existsSync(chatDir)).toBe(false);
    });

    it('does not throw when base directory is empty', () => {
      expect(() => cleanupOldMessages()).not.toThrow();
    });
  });
});
