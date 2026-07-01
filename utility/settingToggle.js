const { getSettings, updateSetting } = require('../Database/config');
const ownerMiddleware = require('./botUtil/Ownermiddleware');
const { formatStylishReply } = require('./formatReply');

/**
 * Creates a toggle command handler for a global boolean setting.
 * @param {string} settingKey - The database setting key (e.g. 'anticall', 'autolike').
 * @param {string} featureName - Human-readable feature name (e.g. 'Anticall', 'Autolike').
 * @param {Object} [options]
 * @param {string} [options.onMessage] - Message shown when turned ON.
 * @param {string} [options.offMessage] - Message shown when turned OFF.
 * @param {string} [options.footer] - Footer text for the buttons message.
 * @returns {Function} An async command handler.
 */
function createSettingToggle(settingKey, featureName, options = {}) {
  const {
    onMessage = `${featureName} is now active!`,
    offMessage = `${featureName} has been deactivated.`,
    footer = '> ©POWERED BY DML-MD',
  } = options;

  return async (context) => {
    await ownerMiddleware(context, async () => {
      const { client, m, args, prefix } = context;

      try {
        const settings = await getSettings();
        if (!settings || Object.keys(settings).length === 0) {
          return await client.sendMessage(
            m.chat,
            { text: formatStylishReply('No settings found. Please check the database.') },
            { quoted: m, ad: true }
          );
        }

        const value = args.join(' ').toLowerCase();

        if (value === 'on' || value === 'off') {
          const action = value === 'on';
          if (settings[settingKey] === action) {
            return await client.sendMessage(
              m.chat,
              { text: formatStylishReply(`${featureName} is already ${value.toUpperCase()}.`) },
              { quoted: m, ad: true }
            );
          }

          await updateSetting(settingKey, action);
          return await client.sendMessage(
            m.chat,
            { text: formatStylishReply(`${featureName} ${value.toUpperCase()}! 🔥 ${action ? onMessage : offMessage}`) },
            { quoted: m, ad: true }
          );
        }

        const buttons = [
          { buttonId: `${prefix}${settingKey} on`, buttonText: { displayText: 'ON ✅' }, type: 1 },
          { buttonId: `${prefix}${settingKey} off`, buttonText: { displayText: 'OFF ❎' }, type: 1 },
        ];

        await client.sendMessage(
          m.chat,
          {
            text: formatStylishReply(`${featureName}: ${settings[settingKey] ? 'ON ✅' : 'OFF ❎'}. Pick an option.`),
            footer,
            buttons,
            headerType: 1,
            viewOnce: true,
          },
          { quoted: m, ad: true }
        );
      } catch (error) {
        console.error(`Error in ${featureName} command:`, error);
        await client.sendMessage(
          m.chat,
          { text: formatStylishReply(`Could not update ${featureName}. Please try again later.`) },
          { quoted: m, ad: true }
        );
      }
    });
  };
}

module.exports = { createSettingToggle };
