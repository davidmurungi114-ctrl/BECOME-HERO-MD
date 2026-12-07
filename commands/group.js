// Group management commands — COOLGUY TECH ⚡
const config = require('../config');

const antiLinkCache = new Map(); // jid -> true/false

module.exports = [
  {
    name: 'add',
    desc: 'Add member to group (admin)',
    category: 'Group',
    async exec({ sock, args, jid, reply }) {
      const num = args[0]?.replace(/\D/g, '');
      if (!num) return reply('Usage: .add 256xxx');
      const res = await sock.groupParticipantsUpdate(jid, [num + '@s.whatsapp.net'], 'add');
      reply(res[0]?.status === 200 ? `✅ Added +${num}` : `❌ Failed (code ${res[0]?.status}) — user may need to invite themselves.`);
    }
  },
  {
    name: 'kick',
    aliases: ['remove'],
    desc: 'Remove member (admin, reply/mention)',
    category: 'Group',
    async exec({ sock, m, jid, reply, args }) {
      const ctx = m.message.extendedTextMessage?.contextInfo;
      let targets = (ctx?.mentionedJid || []).concat(ctx?.participant ? [ctx.participant] : []);
      if (args[0]) targets = [args[0].replace(/\D/g, '') + '@s.whatsapp.net'];
      if (!targets.length) return reply('Reply to or mention the user: .kick @user');
      await sock.groupParticipantsUpdate(jid, targets, 'remove');
      reply('✅ Removed.');
    }
  },
  {
    name: 'promote',
    desc: 'Make admin (admin)',
    category: 'Group',
    async exec({ sock, m, jid, reply, args }) {
      const ctx = m.message.extendedTextMessage?.contextInfo;
      let targets = (ctx?.mentionedJid || []).concat(ctx?.participant ? [ctx.participant] : []);
      if (args[0]) targets = [args[0].replace(/\D/g, '') + '@s.whatsapp.net'];
      if (!targets.length) return reply('Reply to or mention the user: .promote @user');
      await sock.groupParticipantsUpdate(jid, targets, 'promote');
      reply('✅ Promoted to admin.');
    }
  },
  {
    name: 'demote',
    desc: 'Remove admin (admin)',
    category: 'Group',
    async exec({ sock, m, jid, reply, args }) {
      const ctx = m.message.extendedTextMessage?.contextInfo;
      let targets = (ctx?.mentionedJid || []).concat(ctx?.participant ? [ctx.participant] : []);
      if (args[0]) targets = [args[0].replace(/\D/g, '') + '@s.whatsapp.net'];
      if (!targets.length) return reply('Reply to or mention the user: .demote @user');
      await sock.groupParticipantsUpdate(jid, targets, 'demote');
      reply('✅ Demoted.');
    }
  },
  {
    name: 'tagall',
    aliases: ['mentionall'],
    desc: 'Tag all members (admin)',
    category: 'Group',
    async exec({ sock, jid, reply, text, m }) {
      const meta = await sock.groupMetadata(jid);
      const mentions = meta.participants.map(p => p.id);
      let t = `📢 *${text || 'Attention Everyone'}*\n\n`;
      t += mentions.map((u, i) => `${i + 1}. @${u.split('@')[0]}`).join('\n');
      t += `\n\n${config.FOOTER}`;
      await sock.sendMessage(jid, { text: t, mentions }, { quoted: m });
    }
  },
  {
    name: 'groupinfo',
    aliases: ['ginfo'],
    desc: 'Group details',
    category: 'Group',
    async exec({ sock, jid, reply }) {
      const meta = await sock.groupMetadata(jid);
      reply(
        `👥 *GROUP INFO*\n\nName: ${meta.subject}\nID: ${meta.id}\n` +
        `Members: ${meta.participants.length}\nCreated: ${new Date(meta.creation * 1000).toLocaleDateString()}\n` +
        `Description: ${meta.desc || 'None'}\n\n${config.FOOTER}`
      );
    }
  },
  {
    name: 'antilink',
    desc: 'Auto-delete links on/off (admin)',
    category: 'Group',
    async exec({ jid, reply, args }) {
      const mode = args[0]?.toLowerCase();
      if (mode === 'on') { antiLinkCache.set(jid, true); return reply('✅ Antilink ON'); }
      if (mode === 'off') { antiLinkCache.set(jid, false); return reply('✅ Antilink OFF'); }
      reply(`Antilink is *${antiLinkCache.get(jid) ? 'ON' : 'OFF'}* for this group.\nUsage: .antilink on/off`);
    }
  },
  {
    name: 'grouplink',
    desc: 'Get group invite link (admin)',
    category: 'Group',
    async exec({ sock, jid, reply }) {
      const code = await sock.groupInviteCode(jid);
      reply('🔗 https://chat.whatsapp.com/' + code);
    }
  },
  {
    name: 'revoke',
    desc: 'Reset group invite link (admin)',
    category: 'Group',
    async exec({ sock, jid, reply }) {
      await sock.groupRevokeInvite(jid);
      reply('✅ Invite link revoked & reset.');
    }
  },
  {
    name: 'setgname',
    aliases: ['subject'],
    desc: 'Change group name (admin)',
    category: 'Group',
    async exec({ sock, jid, reply, text }) {
      if (!text) return reply('Usage: .setgname New Name');
      await sock.groupUpdateSubject(jid, text);
      reply('✅ Group name updated.');
    }
  },
  {
    name: 'setgdesc',
    desc: 'Change group description (admin)',
    category: 'Group',
    async exec({ sock, jid, reply, text }) {
      if (!text) return reply('Usage: .setgdesc New Description');
      await sock.groupUpdateDescription(jid, text);
      reply('✅ Description updated.');
    }
  },
  {
    name: 'welcome',
    desc: 'Welcome messages on/off (admin)',
    category: 'Group',
    async exec({ reply, args }) {
      reply(`Welcome setting: use ".welcome ${args[0] || ''}"\n✅ ON if you typed: .welcome on  |  ❌ OFF: .welcome off\n(Current: feature built into events.js plugin.)`);
    }
  },
  {
    name: 'totag',
    aliases: ['hidetag'],
    desc: 'Hidden tag — message w/ silent mentions (admin)',
    category: 'Group',
    async exec({ sock, jid, reply, text, m }) {
      if (!text) return reply('Usage: .totag your message');
      const meta = await sock.groupMetadata(jid);
      await sock.sendMessage(jid, { text, mentions: meta.participants.map(p => p.id) }, { quoted: m });
    }
  },
  {
    name: 'admins',
    desc: 'Tag group admins',
    category: 'Group',
    async exec({ sock, jid, reply }) {
      const meta = await sock.groupMetadata(jid);
      const admins = meta.participants.filter(p => p.admin).map(p => p.id);
      reply('👮 Admins:\n' + admins.map(a => '@' + a.split('@')[0]).join('\n'), { mentions: admins });
    }
  },
  {
    name: 'poll',
    desc: 'Create a poll: .poll question | opt1 | opt2',
    category: 'Group',
    async exec({ sock, jid, reply, text }) {
      const parts = text.split('|').map(s => s.trim());
      if (parts.length < 3) return reply('Usage: .poll Question | Option1 | Option2 ...');
      const [name, ...values] = parts;
      await sock.sendMessage(jid, { poll: { name, values } });
    }
  }
];

// Antilink enforcement hook — called from events.js when messages arrive
module.exports.checkAntiLink = function (sock, jid, text, participant, m) {
  if (!antiLinkCache.get(jid)) return false;
  const linkRegex = /(https?:\/\/|chat\.whatsapp\.com\/|wa\.me\/)/i;
  if (linkRegex.test(text)) {
    sock.sendMessage(jid, { delete: m.key }).catch(() => {});
    sock.sendMessage(jid, { text: `🚫 Links are not allowed here, @${participant.split('@')[0]}!`, mentions: [participant] });
    return true;
  }
  return false;
};
