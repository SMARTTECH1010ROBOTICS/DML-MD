const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('antidelete', 'Antidelete', {
  onMessage: 'Deleted messages will now be logged.',
  offMessage: 'Deleted messages will no longer be logged.',
});
//DML
