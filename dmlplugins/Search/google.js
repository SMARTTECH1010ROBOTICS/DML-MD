module.exports = async (context) => {
  const { client, m, text } = context;
  const axios = require("axios");

  if (!text) {
    return m.reply(`╭━〔 🔎 GOOGLE SEARCH 〕━╮
┃ ❌ *Missing Search Term*
┃
┃ ➤ Example:
┃ .google What is treason
╰━━━━━━━━━━━━━━━━━━━╯`);
  }

  const googleApiKey = process.env.GOOGLE_API_KEY;
  const googleCx = process.env.GOOGLE_CX;
  if (!googleApiKey || !googleCx) {
    return m.reply(`╭━〔 ⚠️ CONFIG ERROR 〕━╮
┃ ❌ GOOGLE_API_KEY or GOOGLE_CX not set
┃ ➤ Configure these environment variables
╰━━━━━━━━━━━━━━━━━━━╯`);
  }

  try {
    let { data } = await axios.get(
      `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(text)}&key=${googleApiKey}&cx=${googleCx}`
    );

    if (!data.items || data.items.length === 0) {
      return m.reply(`╭━〔 🔎 GOOGLE SEARCH 〕━╮
┃ ❌ *No Results Found*
┃
┃ Try using different keywords.
╰━━━━━━━━━━━━━━━━━━━╯`);
    }

    let msg = `╭━〔 🌐 GOOGLE SEARCH RESULT 〕━╮
┃ 🔍 *Query:* ${text}
╰━━━━━━━━━━━━━━━━━━━╯\n\n`;

    data.items.slice(0, 5).forEach((item, index) => {
      msg += `╭─〔 📌 Result ${index + 1} 〕
┃ 🏷️ *Title:* ${item.title}
┃ 📝 *Snippet:* ${item.snippet}
┃ 🔗 *Link:* ${item.link}
╰─────────────────╯\n\n`;
    });

    msg += `✨ Powered by Dml`;

    m.reply(msg);

  } catch (e) {
    m.reply(`╭━〔 ⚠️ SYSTEM ERROR 〕━╮
┃ ❌ ${e.message}
╰━━━━━━━━━━━━━━━━━━━╯`);
  }
};
