const { createGroupSettingToggle } = require('../../utility/groupSettingToggle');

module.exports = createGroupSettingToggle('antidemote', 'Antidemote', {
  onMessage: 'Demotion protection is now active.',
  offMessage: 'Demotion protection has been disabled.',
});
//DML
