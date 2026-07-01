const { createGroupSettingToggle } = require('../../utility/groupSettingToggle');

module.exports = createGroupSettingToggle('antipromote', 'Antipromote', {
  onMessage: 'Promotion control is now active.',
  offMessage: 'Promotion control has been disabled.',
});
