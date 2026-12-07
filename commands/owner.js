// Owner & bot control commands — COOLGUY TECH ⚡
const config = require('../config');

module.exports = [
  {
    name: 'owner',
    desc: 'Show bot owner contact',
    category: 'Owner',
    async exec({ reply }) {
      await reply(
        `👑 *BOT OWNER*\n\n` +
        `Name: ${config.OWNER_NAME}\n` +
        `Number: +${config.OWNER_NUMBER}\n` +
        `wa.me/${config.OWNER_NUMBER}\n\n${config.FOOTER}`
      );
    }
  },
  {
    name: 'channel',
    desc: 'Official channel link',
    category: 'Owner',
    async exec({ reply }) {
      await reply(`📢 *Official Channel*\n\n${config.CHANNEL_TEXT}\n\n${config.FOOTER}`);
    }
  },
  {
    name: 'menu',
    aliases: ['help', 'commands'],
    desc: 'Show all commands',
    category: 'Owner',
    async exec({ sock, reply, jid }) {
      const { commands } = require('../handler');
      const cats = {};
      commands.forEach(c => {
        (cats[c.category || 'General'] = cats[c.category || 'General'] || []).push(config.PREFIX + c.name);
      });
      let menu = `╭━━━「 *${config.BOT_NAME}* 」\n`;
      menu += `┃ 👑 Owner: ${config.OWNER_NAME}\n┃ ⚡ Prefix: ${config.PREFIX}\n`;
      menu += `┃ 📜 Commands: ${commands.length}\n╰━━━━━━━━━━━━━\n\n`;
      for (const cat of Object.keys(cats)) {
        menu += `╭─「 *${cat.toUpperCase()}* 」\n┃ ${cats[cat].join('\n┃ ')}\n╰──────────\n\n`;
      }
      menu += `${config.CHANNEL_TEXT}\n\n${config.FOOTER}`;
      await sock.sendMessage(jid, { image: { url: config.BOT_DP }, caption: menu }, { quoted: {} });
    }
  },
  {
    name: 'ping',
    desc: 'Check bot speed',
    category: 'Owner',
    async exec({ reply }) {
      const t = Date.now();
      const msg = await reply('🏓 Pinging...');
      await sock.sendMessage(jid, { text: `🏓 Pong! *${Date.now() - t} ms*`, edit: msg.key });
    }
  },
  {
    name: 'runtime',
    desc: 'Bot uptime',
    category: 'Owner',
    async exec({ reply }) {
      const s = Math.floor(process.uptime());
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mnt = Math.floor(s % 3600 / 60);
      await reply(`⏱️ Runtime: *${d}d ${h}h ${mnt}m ${s % 60}s*`);
    }
  },
  {
    name: 'script',
    desc: 'Bot source info',
    category: 'Owner',
    async exec({ reply }) {
      await reply(`🛠️ *${config.BOT_NAME}*\nBase: Baileys (WhatsApp-MD)\nAuthor: COOLGUY TECH ⚡\n\n${config.CHANNEL_TEXT}`);
    }
  },
  {
    name: 'block',
    desc: 'Block a user (owner)',
    category: 'Owner',
    async exec({ sock, args, reply }) {
      const num = args[0]?.replace(/\D/g, '');
      if (!num) return reply('Usage: .block 256xxx');
      await sock.updateBlockStatus(num + '@s.whatsapp.net', 'block');
      reply('✅ Blocked +' + num);
    }
  },
  {
    name: 'unblock',
    desc: 'Unblock a user (owner)',
    category: 'Owner',
    async exec({ sock, args, reply }) {
      const num = args[0]?.replace(/\D/g, '');
      if (!num) return reply('Usage: .unblock 256xxx');
      await sock.updateBlockStatus(num + '@s.whatsapp.net', 'unblock');
      reply('✅ Unblocked +' + num);
    }
  },
  {
    name: 'public',
    desc: 'Enable public mode (owner)',
    category: 'Owner',
    async exec({ reply }) { config.PUBLIC_MODE = true; reply('✅ Public mode ON — everyone can use the bot.'); }
  },
  {
    name: 'self',
    desc: 'Owner-only mode (owner)',
    category: 'Owner',
    async exec({ reply }) { config.PUBLIC_MODE = false; reply('✅ Self mode ON — only the owner can use the bot.'); }
  },
  {
    name: 'setpp',
    desc: 'Set bot profile picture (owner, reply to image)',
    category: 'Owner',
    async exec({ sock, m, reply }) {
      const img = m.message.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
      if (!img) return reply('📸 Reply to an image with .setpp');
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(img, 'image');
      let buffer = Buffer.from([]);
      for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
      await sock.updateProfilePicture(sock.user.id, buffer);
      reply('✅ Profile picture updated!');
    }
  }
];
