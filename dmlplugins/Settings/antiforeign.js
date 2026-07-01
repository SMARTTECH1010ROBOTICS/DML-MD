const { createGroupSettingToggle } = require('../../utility/groupSettingToggle');

module.exports = createGroupSettingToggle('antiforeign', 'Antiforeign', {
  requireBotAdmin: true,
  onMessage: 'Foreign number enforcement is now active.',
  offMessage: 'Foreign number enforcement has been disabled.',
});
// DML
