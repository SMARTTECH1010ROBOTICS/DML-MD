const { getSettings, getGroupSetting, updateGroupSetting } = require('../Database/config');
const ownerMiddleware = require('./botUtil/Ownermiddleware');

/**
 * Creates a toggle command handler for a group-level boolean setting.
 * @param {string} settingKey - The group setting key (e.g. 'antitag', 'antipromote').
 * @param {string} featureName - Human-readable feature name (e.g. 'Antitag', 'Antipromote').
 * @param {Object} [options]
 * @param {boolean} [options.requireBotAdmin] - Whether the bot must be admin to enable.
 * @param {string} [options.onMessage] - Extra text shown when turned ON.
 * @param {string} [options.offMessage] - Extra text shown when turned OFF.
 * @returns {Function} An async command handler.
 */
function createGroupSettingToggle(settingKey, featureName, options = {}) {
  const {
    requireBotAdmin = false,
    onMessage = `${featureName} protection is active.`,
    offMessage = `${featureName} has been deactivated.`,
  } = options;

  return async (context) => {
    await ownerMiddleware(context, async () => {
      const { client, m, args } = context;
      const value = args[0]?.toLowerCase();
      const jid = m.chat;

      if (!jid.endsWith('@g.us')) {
        return await m.reply(
`╭─〔 ⚠️ DML-MD | Group Only 〕─╮
│ This command can only be used in groups.
╰───────────────────────╯`
        );
      }

      const settings = await getSettings();
      const prefix = settings.prefix;

      const groupSettings = await getGroupSetting(jid);
      const isEnabled = groupSettings?.[settingKey] === true;

      if (requireBotAdmin && value === 'on') {
        const Myself = await client.decodeJid(client.user.id);
        const groupMetadata = await client.groupMetadata(m.chat);
        const userAdmins = groupMetadata.participants
          .filter(p => p.admin !== null)
          .map(p => p.id);
        const isBotAdmin = userAdmins.includes(Myself);

        if (!isBotAdmin) {
          return await m.reply(`❌ I need admin privileges to enable ${featureName}.`);
        }
      }

      if (value === 'on' || value === 'off') {
        const action = value === 'on';

        if (isEnabled === action) {
          return await m.reply(
`╭─〔 ℹ️ STATUS CHECK 〕─╮
│ ${featureName} is already ${value.toUpperCase()}.
│ No changes applied.
╰───────────────────╯`
          );
        }

        await updateGroupSetting(jid, settingKey, action ? 'true' : 'false');
        await m.reply(
`╭─〔 ✅ SYSTEM UPDATE 〕─╮
│ ${featureName} ${value.toUpperCase()}! 🔥
│ ${action ? onMessage : offMessage}
╰───────────────────╯`
        );
      } else {
        await m.reply(
`╭─〔 ⚙️ ${featureName.toUpperCase()} STATUS 〕─╮
│ Current: ${isEnabled ? 'ON ✅' : 'OFF ❎'}
│ Use: ${prefix}${settingKey} on
│ Use: ${prefix}${settingKey} off
╰───────────────────╯`
        );
      }
    });
  };
}

module.exports = { createGroupSettingToggle };
