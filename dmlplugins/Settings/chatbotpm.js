const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('chatbotpm', 'Chatbot PM', {
  onMessage: 'Bot will now auto-reply to private messages.',
  offMessage: 'Auto-reply in PMs has been disabled.',
});
