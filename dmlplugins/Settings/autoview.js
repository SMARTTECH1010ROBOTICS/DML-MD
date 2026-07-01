const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('autoview', 'Autoview', {
  onMessage: 'Bot will now auto-view all statuses.',
  offMessage: 'Status auto-view has been disabled.',
});
//DML
