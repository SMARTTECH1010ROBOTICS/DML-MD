const acrcloud = require("acrcloud");

module.exports = async (context) => {
    const { client, m } = context;

    try {
        const acrHost = process.env.ACR_HOST || 'identify-ap-southeast-1.acrcloud.com';
        const acrAccessKey = process.env.ACR_ACCESS_KEY;
        const acrAccessSecret = process.env.ACR_ACCESS_SECRET;

        if (!acrAccessKey || !acrAccessSecret) {
            return m.reply("ACRCloud credentials are not configured. Set ACR_ACCESS_KEY and ACR_ACCESS_SECRET environment variables.");
        }

        const acr = new acrcloud({
            host: acrHost,
            access_key: acrAccessKey,
            access_secret: acrAccessSecret
        });

        await client.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });

        if (!m.quoted) return m.reply("Quote an audio/video message, you deaf imbecile.");

        const p = m.quoted ? m.quoted : m;
        const buffer = await p.download();

        const { status, metadata } = await acr.identify(buffer);
        if (status.code !== 0) {
            await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return m.reply("Song not recognized. Your audio is as indecipherable as your life choices.");
        }

        const { title, artists, album, genres, release_date } = metadata.music[0];
        let txt = `*🎵DML-MD SONG IDENTIFIED*\n\n`;
        txt += `*Title:* ${title}\n`;
        if (artists) txt += `*Artists:* ${artists.map(v => v.name).join(', ')}\n`;
        if (album) txt += `*Album:* ${album.name}\n`;
        if (genres) txt += `*Genres:* ${genres.map(v => v.name).join(', ')}\n`;
        if (release_date) txt += `*Release:* ${release_date}\n`;

        await client.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        await m.reply(txt + `\n—\nDML-MD`);

    } catch (error) {
        console.error('Music recognition error:', error);
        await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        await m.reply(`Music recognition failed. Your audio is probably garbage.\nError: ${error.message}`);
    }
};