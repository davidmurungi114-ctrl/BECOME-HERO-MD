// Group event handlers: welcome/left messages
const config = require('../config');

module.exports = {
  name: 'events',
  desc: 'Welcome & goodbye messages',
  category: 'System',
  exec: () => {}
};

// Exported for index.js to use on group-participants events
module.exports.welcome = async function (sock, jid, participant) {
  const meta = await sock.groupMetadata(jid);
  await sock.sendMessage(jid, {
    text:
      `🎉 *WELCOME* @${participant.split('@')[0]} to *${meta.subject}*!\n\n` +
      `You are member #${meta.participants.length}\n` +
      `Type ${config.PREFIX}menu to see what I can do!\n\n${config.FOOTER}`,
    mentions: [participant]
  });
};

module.exports.goodbye = async function (sock, jid, participant) {
  await sock.sendMessage(jid, {
    text: `😢 *GOODBYE* @${participant.split('@')[0]} has left the group.\n\n${config.FOOTER}`,
    mentions: [participant]
  });
};
