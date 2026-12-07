// BECOME HERO MD — Main entry
// Powered by COOLGUY TECH ⚡
const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const { Telegraf } = require('telegraf');
const config = require('./config');
const { loadCommands, handleMessage } = require('./handler');

const logger = pino({ level: 'silent' });
let sock = null;
let pendingPairResolve = null;

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    browser: ['BECOME HERO MD', 'Chrome', '121.0.0'],
    auth: state,
    getMessage: async () => ({ conversation: '' })
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, pairingCode } = update;

    if (pairingCode) {
      console.log('\n🔗 PAIRING CODE: ' + pairingCode + '\n');
      if (pendingPairResolve) {
        pendingPairResolve(pairingCode);
        pendingPairResolve = null;
      }
    }

    if (connection === 'connecting') {
      console.log('⚡ ' + config.BOT_NAME + ' connecting...');
    }

    if (connection === 'open') {
      console.log('✅ ' + config.BOT_NAME + ' is ONLINE!');
      console.log('👑 Owner: +' + config.OWNER_NUMBER);
      console.log('⚡ ' + config.FOOTER);
      if (pendingPairResolve) { pendingPairResolve('✅ Already paired!'); pendingPairResolve = null; }
    }

    if (connection === 'close') {
      const code = new Boom(lastDisconnect?.error)?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log('❌ Logged out. Delete the /session folder and restart to pair again.');
        process.exit(0);
      }
      console.log('🔁 Reconnecting...');
      setTimeout(startBot, 3000);
    }
  });

  loadCommands();

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message) return;
    try { await handleMessage(sock, m); } catch (e) { console.error('Command error:', e.message); }
  });
}

// ─── Telegram pairing bridge ───
// User sends: /pair 256750xxxxxx  → Telegram replies with the pairing code
// User enters that code inside WhatsApp → Linked Devices → Link with Phone Number
function startTelegramBridge() {
  if (!config.TELEGRAM_BOT_TOKEN || config.TELEGRAM_BOT_TOKEN.includes('PASTE')) {
    console.log('⚠️  Telegram pairing bridge not configured (add token in config.js or env).');
    return;
  }
  const bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);

  bot.start((ctx) => ctx.reply(
    `⚡ ${config.BOT_NAME} — Pairing Service\n\n` +
    `Send: /pair 256XXXXXXXXX\n` +
    `(your WhatsApp number with country code, no +)\n\n` +
    `You'll get a code. Enter it in WhatsApp:\n` +
    `Settings → Linked Devices → Link with Phone Number\n\n${config.FOOTER}`
  ));

  bot.command('pair', async (ctx) => {
    const number = (ctx.message.text.split(' ')[1] || '').replace(/\D/g, '');
    if (!number || number.length < 8) {
      return ctx.reply('❌ Usage: /pair 256750765838');
    }
    if (!sock) return ctx.reply('⏳ Bot is starting, try again in a few seconds...');

    ctx.reply('⏳ Generating your pairing code...');
    const codePromise = new Promise((res) => { pendingPairResolve = res; });

    try {
      await sock.requestPairingCode(number);
      const code = await Promise.race([
        codePromise,
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000))
      ]);
      ctx.reply(
        `🔗 *Your Pairing Code:*\n\n*${code}*\n\n` +
        `1️⃣ Open WhatsApp on your phone\n` +
        `2️⃣ Settings → Linked Devices → Link with Phone Number\n` +
        `3️⃣ Enter the code above\n\n` +
        `⚠️ Code expires in a few minutes — enter it fast!\n\n${config.FOOTER}`,
        { parse_mode: 'Markdown' }
      );
    } catch (e) {
      ctx.reply('❌ Pairing failed: ' + e.message);
    }
  });

  bot.launch();
  console.log('📡 Telegram pairing bridge running.');
}

startBot();
startTelegramBridge();
