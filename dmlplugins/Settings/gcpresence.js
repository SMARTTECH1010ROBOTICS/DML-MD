const { createGroupSettingToggle } = require('../../utility/groupSettingToggle');

module.exports = createGroupSettingToggle('gcpresence', 'GC Presence', {
  onMessage: 'Bot will now simulate typing and recording in this group.',
  offMessage: 'GC presence simulation has been disabled.',
});
