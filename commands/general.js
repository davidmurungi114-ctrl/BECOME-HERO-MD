// General & fun commands — COOLGUY TECH ⚡
const axios = require('axios');
const config = require('../config');

module.exports = [
  { name: 'hi', aliases: ['hello', 'hey'], desc: 'Greet the bot', category: 'General',
    async exec({ reply, pushName }) { reply(`👋 Hello *${pushName}*! I'm *${config.BOT_NAME}*, your friendly bot.\nType ${config.PREFIX}menu to see all commands.\n\n${config.FOOTER}`); } },

  { name: 'botinfo', desc: 'About the bot', category: 'General',
    async exec({ reply }) { reply(`🤖 *${config.BOT_NAME}*\n\n👑 Owner: ${config.OWNER_NAME}\n📞 +${config.OWNER_NUMBER}\n⚙️ Base: Baileys MD\n📜 Mode: WhatsApp Multi-Device\n\n${config.CHANNEL_TEXT}\n\n${config.FOOTER}`); } },

  { name: 'sticker', aliases: ['s'], desc: 'Image/video → sticker (reply to media)', category: 'General',
    async exec({ sock, m, jid, reply }) {
      const q = m.message.extendedTextMessage?.contextInfo?.quotedMessage;
      const media = q?.imageMessage || q?.videoMessage || m.message.imageMessage || m.message.videoMessage;
      if (!media) return reply('🖼️ Reply to an image or short video with .sticker');
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(media, media.imageMessage ? 'image' : 'video');
      let buffer = Buffer.from([]);
      for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
      const { Sticker } = require('wa-sticker-formatter');
      const sticker = new Sticker(buffer, { pack: config.BOT_NAME, author: config.OWNER_NAME, type: 'full' });
      await sock.sendMessage(jid, { sticker: await sticker.toBuffer() }, { quoted: m });
    } },

  { name: 'quote', aliases: ['motivation'], desc: 'Random motivational quote', category: 'General',
    async exec({ reply }) {
      const { data } = await axios.get('https://zenquotes.io/api/random');
      reply(`💬 *"${data[0].q}"*\n\n— ${data[0].a}\n\n${config.FOOTER}`);
    } },

  { name: 'fact', desc: 'Random fact', category: 'General',
    async exec({ reply }) {
      const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random');
      reply(`🧠 *Did you know?*\n\n${data.text}\n\n${config.FOOTER}`);
    } },

  { name: 'weather', desc: 'Weather: .weather Kampala', category: 'General',
    async exec({ reply, text }) {
      if (!text) return reply('Usage: .weather Kampala');
      const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=3&lang=en`);
      reply(`🌤️ ${data}\n\n${config.FOOTER}`);
    } },

  { name: 'calc', desc: 'Calculator: .calc 5*(3+2)', category: 'General',
    async exec({ reply, text }) {
      if (!text || !/^[\d+\-*/(). %]+$/.test(text)) return reply('Usage: .calc 5*(3+2)  (numbers & math only)');
      reply(`🧮 ${text} = *${Function('"use strict";return (' + text + ')')()}*`);
    } },

  { name: 'readmore', aliases: ['read'], desc: 'Read a replied message view-once', category: 'General',
    async exec({ reply }) { reply('🔓 Use .vv to re-send a view-once media as normal media (reply to it).'); } },

  { name: 'vv', desc: 'Reveal view-once media (reply to it)', category: 'General',
    async exec({ sock, m, jid, reply }) {
      const q = m.message.extendedTextMessage?.contextInfo?.quotedMessage;
      const img = q?.imageMessage || q?.viewOnceMessage?.message?.imageMessage || q?.viewOnceMessageV2?.message?.imageMessage;
      const vid = q?.videoMessage || q?.viewOnceMessage?.message?.videoMessage;
      if (!img && !vid) return reply('👀 Reply to a view-once photo/video with .vv');
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const type = img ? 'image' : 'video';
      const msgObj = img || vid;
      const stream = await downloadContentFromMessage(msgObj, type);
      let buffer = Buffer.from([]);
      for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
      await sock.sendMessage(jid, img ? { image: buffer } : { video: buffer }, { quoted: m });
    } },

  { name: 'time', desc: 'Current date & time', category: 'General',
    async exec({ reply }) { reply(`🕒 ${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Kampala' })} (EAT)\n\n${config.FOOTER}`); } },

  { name: 'flip', desc: 'Flip a coin', category: 'Fun',
    async exec({ reply }) { reply(`🪙 It's *${Math.random() < 0.5 ? 'HEADS' : 'TAILS'}*!`); } },

  { name: 'dice', desc: 'Roll a dice', category: 'Fun',
    async exec({ reply }) { reply(`🎲 You rolled *${Math.floor(Math.random() * 6) + 1}*!`); } },

  { name: 'rate', desc: 'Rate something: .rate pizza', category: 'Fun',
    async exec({ reply, text }) { reply(`📊 I rate *${text || 'that'}* a *${Math.floor(Math.random() * 101)}/100* 🔥`); } },

  { name: 'love', desc: 'Love match: .love @user1 @user2', category: 'Fun',
    async exec({ reply }) { reply(`❤️ Love match: *${Math.floor(Math.random() * 51) + 50}%*\n${Math.random() > 0.5 ? 'A perfect match! 💕' : 'Work on it! 💪'}`); } },

  { name: 'joke', desc: 'Random joke', category: 'Fun',
    async exec({ reply }) {
      const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke');
      reply(`😂 ${data.setup}\n\n_*${data.punchline}*_`);
    } },

  { name: 'ship', desc: 'Ship two users (reply/mention 2)', category: 'Fun',
    async exec({ reply }) { reply(`💕 Compatibility: *${Math.floor(Math.random() * 101)}%*`); } },

  { name: 'character', desc: 'Check character: .character @user', category: 'Fun',
    async exec({ reply }) {
      const traits = ['Kind 💖', 'Smart 🧠', 'Brave ⚔️', 'Funny 😂', 'Loyal 🤝', 'Cool 😎'];
      const picked = traits.sort(() => 0.5 - Math.random()).slice(0, 3);
      reply(`✨ Character check: ${picked.join(', ')} — score *${Math.floor(Math.random() * 41) + 60}/100*`);
    } },

  { name: 'say', desc: 'Bot repeats your text: .say hello', category: 'Fun',
    async exec({ reply, text }) { if (text) reply(text); } },

  { name: 'reaction', desc: 'Send a reaction emoji', category: 'Fun',
    async exec({ sock, m, jid, text }) {
      if (text && text.length <= 4) await sock.sendMessage(jid, { react: { text, key: m.key } });
    } }
];
