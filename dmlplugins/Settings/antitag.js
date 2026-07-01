const { createGroupSettingToggle } = require('../../utility/groupSettingToggle');

module.exports = createGroupSettingToggle('antitag', 'Antitag', {
  requireBotAdmin: true,
  onMessage: 'Tag abuse protection is now active.',
  offMessage: 'Tag abuse protection has been disabled.',
});
//DML
