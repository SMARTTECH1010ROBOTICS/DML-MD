const { createSettingToggle } = require('../../utility/settingToggle');

module.exports = createSettingToggle('startmessage', 'Start Message', {
  onMessage: 'Welcome messages will be sent on connection.',
  offMessage: 'Welcome messages have been disabled.',
});
//DML
