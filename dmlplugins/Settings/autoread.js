const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('autoread', 'Autoread', {
  onMessage: 'Bot will now auto-read all messages.',
  offMessage: 'Auto-read has been disabled.',
});
//DML
