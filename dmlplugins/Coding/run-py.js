const ownerMiddleware = require('../../utility/botUtil/Ownermiddleware');

module.exports = async (context) => {
    await ownerMiddleware(context, async () => {
        const { m } = context;

        const {c, cpp, node, python, java} = require('compile-run');

        if (m.quoted && m.quoted.text) {
            const code = m.quoted.text;

            try {
                let result = await python.runSource(code);
                if (result.stdout) m.reply(result.stdout);
                if (result.stderr) m.reply(result.stderr);
            } catch (err) {
                console.log(err);
                m.reply(err.stderr || String(err));
            }
        } else {
            m.reply('Quote a valid and short python code to compile');
        }
    });
};

