const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('autolike', 'Autolike', {
  onMessage: 'Bot will now auto-like statuses.',
  offMessage: 'Status auto-like has been disabled.',
});
//DML
