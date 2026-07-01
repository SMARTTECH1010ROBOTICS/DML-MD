const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('anticall', 'Anticall', {
  onMessage: 'Incoming calls will now be auto-rejected.',
  offMessage: 'Call rejection has been disabled.',
});
//DML
