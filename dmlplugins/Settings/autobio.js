const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('autobio', 'Autobio', {
  onMessage: 'Bot will now auto-update its bio.',
  offMessage: 'Auto-bio updates have been disabled.',
});
//DML
