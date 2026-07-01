const fetch = require('node-fetch');

/**
 * Creates a logo/text-effect generation command handler.
 * @param {string} apiPath - The API path segment (e.g. 'advanced-glow', 'blackpink-logo/v1').
 * @param {string} caption - Caption text for the generated image.
 * @returns {Function} An async command handler.
 */
function createLogoGenerator(apiPath, caption) {
  return async (context) => {
    const { client, m, text } = context;

    if (!text) return m.reply('Please provide some text for the logo.');
    if (text.length > 50) return m.reply('Text too long. Please keep it under 50 characters.');

    try {
      await client.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });

      const url = `https://api.nekolabs.web.id/canvas/ephoto/${apiPath}?text=${encodeURIComponent(text.trim())}`;
      const response = await fetch(url);

      if (!response.ok) {
        await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        return m.reply('API error. Please try again later.');
      }

      const buffer = await response.buffer();

      await client.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

      await client.sendMessage(m.chat, {
        image: buffer,
        caption,
      }, { quoted: m });

    } catch (error) {
      await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
      m.reply('Something went wrong generating the logo. Please try again.');
    }
  };
}

module.exports = { createLogoGenerator };
