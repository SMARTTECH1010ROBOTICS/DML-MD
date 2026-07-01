module.exports = async (client, m, Owner, prefix) => {
  try {
    const textL = m.text.toLowerCase();
    const quotedMessage = m.msg?.contextInfo?.quotedMessage;

    if (quotedMessage && textL.startsWith(prefix + "save") && !m.quoted.chat.includes("status@broadcast")) {
      return m.reply("You did not tag a status media to save.");
    }

    if (Owner && quotedMessage && textL.startsWith(prefix + "save") && m.quoted.chat.includes("status@broadcast")) {
      if (quotedMessage.imageMessage) {
        let imageCaption = quotedMessage.imageMessage.caption;
        let imageUrl = await client.downloadAndSaveMediaMessage(quotedMessage.imageMessage);
        await client.sendMessage(m.chat, { image: { url: imageUrl }, caption: imageCaption });
      }

      if (quotedMessage.videoMessage) {
        let videoCaption = quotedMessage.videoMessage.caption;
        let videoUrl = await client.downloadAndSaveMediaMessage(quotedMessage.videoMessage);
        await client.sendMessage(m.chat, { video: { url: videoUrl }, caption: videoCaption });
      }
    }
  } catch (err) {
    console.error('DML-MD Status Saver Error:', err.message);
  }
}