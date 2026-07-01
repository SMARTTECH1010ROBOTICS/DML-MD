const { c, cpp, node, python, java } = require('compile-run');

const runners = { c, cpp, node, python, java };

/**
 * Creates a code compilation/execution command handler.
 * @param {string} language - The compile-run runner name ('c', 'cpp', 'node', 'python', 'java').
 * @param {string} languageLabel - Human-readable language name for messages.
 * @returns {Function} An async command handler.
 */
function createCodeRunner(language, languageLabel) {
  const runner = runners[language];
  if (!runner) {
    throw new Error(`Unknown language runner: ${language}`);
  }

  return async (context) => {
    const { m } = context;

    if (!m.quoted || !m.quoted.text) {
      return m.reply(`Quote a valid and short ${languageLabel} code to compile`);
    }

    const code = m.quoted.text;

    try {
      const result = await runner.runSource(code);
      if (result.stdout) m.reply(result.stdout);
      if (result.stderr) m.reply(result.stderr);
    } catch (err) {
      console.log(err);
      m.reply(err.stderr || `Error compiling ${languageLabel} code.`);
    }
  };
}

module.exports = { createCodeRunner };
