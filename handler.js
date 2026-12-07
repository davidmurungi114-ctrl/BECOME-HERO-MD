// BECOME HERO MD — Command handler & plugin loader
const fs = require('fs');
const path = require('path');
const config = require('./config');

const commands = [];   // { name, aliases[], category, desc, exec }

function register(cmd) {
  commands.push(cmd);
}

function loadCommands() {
  const dir = path.join(__dirname, 'commands');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    try {
      const plugin = require(path.join(dir, file));
      (Array.isArray(plugin) ? plugin : [plugin]).forEach(register);
    } catch (e) {
      console.error('⚠️ Failed to load', file, e.message);
    }
  }
  console.log(`📜 Loaded ${commands.length} commands.`);
}

function getGroupMetadata(sock, jid) {
  return sock.groupMetadata(jid);
}

async function handleMessage(sock, m) {
  const jid = m.key.remoteJid;
  const isGroup = jid.endsWith('@g.us');
  const senderJid = (m.key.participant || jid);
  const senderNum = senderJid.split('@')[0].replace(/\D/g, '');
  const isOwner = senderNum === config.OWNER_NUMBER.replace(/\D/g, '');
  const fromMe = m.key.fromMe;
  const pushName = m.pushName || 'User';

  let body = '';
  const msg = m.message;
  if (msg.conversation) body = msg.conversation;
  else if (msg.extendedTextMessage?.text) body = msg.extendedTextMessage.text;
  else if (msg.imageMessage?.caption) body = msg.imageMessage.caption;
  else if (msg.videoMessage?.caption) body = msg.videoMessage.caption;
  else return;

  if (!body.startsWith(config.PREFIX)) return;

  const args = body.slice(config.PREFIX.length).trim().split(/ +/);
  const cmdName = args.shift().toLowerCase();
  const text = body.slice(config.PREFIX.length + cmdName.length).trim();

  const ctx = {
    sock, m, jid, isGroup, isOwner, fromMe, pushName, args, text,
    sender: senderJid,
    reply: (content, extra = {}) => sock.sendMessage(jid, { text: content, ...extra }, { quoted: m }),
    sendImg: (url, caption = '') => sock.sendMessage(jid, { image: { url }, caption }, { quoted: m })
  };

  // permissions
  if (!config.PUBLIC_MODE && !isOwner && !fromMe) {
    const ownerOnly = ['block', 'unblock', 'broadcast', 'join', 'leave', 'setpp', 'public', 'self'];
    if (commands.find(c => c.name === cmdName && ownerOnly.includes(c.name))) return;
  }

  const cmd = commands.find(
    c => c.name === cmdName || (c.aliases || []).includes(cmdName)
  );
  if (cmd) {
    try { await cmd.exec(ctx); } catch (e) {
      console.error('Error in', cmdName, e.message);
      ctx.reply('❌ Error: ' + e.message);
    }
  }
}

module.exports = { loadCommands, handleMessage, commands, getGroupMetadata };
