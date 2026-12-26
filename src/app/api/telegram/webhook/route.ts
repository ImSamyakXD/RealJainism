import { NextResponse } from 'next/server';
import { askJainGPT, clearJainGPTMemory } from '@/lib/jaingpt';

const TELEGRAM_API_BASE = 'https://api.telegram.org';
const MAX_TELEGRAM_MSG_LEN = 4000;

function splitMessage(text: string, maxLen = MAX_TELEGRAM_MSG_LEN): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > maxLen) {
    let splitIdx = remaining.lastIndexOf('\n', maxLen);
    if (splitIdx < maxLen * 0.4) {
      splitIdx = remaining.lastIndexOf(' ', maxLen);
    }
    if (splitIdx <= 0) {
      splitIdx = maxLen;
    }
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function sendTelegramAction(token: string, chatId: number, action: 'typing') {
  try {
    await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendChatAction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, action }),
    });
  } catch {
    // non-fatal
  }
}

async function sendTelegramMessage(token: string, chatId: number, text: string) {
  const chunks = splitMessage(text);

  for (const chunk of chunks) {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: chunk,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
      }),
    });

    // If Telegram rejects Markdown formatting due to unescaped symbols, retry as plain text
    if (!res.ok) {
      await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: chunk,
          disable_web_page_preview: true,
        }),
      });
    }
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'JainGPT Telegram Webhook',
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
}

export async function POST(req: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error('TELEGRAM_BOT_TOKEN is not configured.');
    return NextResponse.json({ ok: false, error: 'Missing TELEGRAM_BOT_TOKEN' }, { status: 500 });
  }

  // Optional webhook secret verification
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (expectedSecret) {
    const providedSecret = req.headers.get('x-telegram-bot-api-secret-token');
    if (providedSecret !== expectedSecret) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const update = await req.json();
    const msg = update?.message || update?.edited_message;
    const chatId: number | undefined = msg?.chat?.id;
    const rawText: string | undefined = msg?.text;

    // Acknowledge non-text updates so Telegram does not retry
    if (!chatId || !rawText || !rawText.trim()) {
      return NextResponse.json({ ok: true });
    }

    const text = rawText.trim();

    if (text === '/start' || text.startsWith('/start ')) {
      await sendTelegramMessage(
        token,
        chatId,
        [
          '🙏 *जय जिनेन्द्र! Welcome to JainGPT*',
          '',
          'Ask me anything about Jain scriptures, Agams, philosophy, Karma theory, Tirthankaras, or daily practice — in Hindi or English.',
          '',
          '*Try asking:*',
          '• पंच महाव्रत क्या हैं?',
          '• अनेकांतवाद का सिद्धांत क्या है?',
          '• What is Karma Theory in Jainism?',
          '',
          'Commands: /clear (reset memory) · /help',
          'Web: https://realjainism.bot.cd/chat',
        ].join('\n')
      );
      return NextResponse.json({ ok: true });
    }

    if (text === '/help') {
      await sendTelegramMessage(
        token,
        chatId,
        [
          '🕉️ *JainGPT Help*',
          '',
          'Simply send any question in Hindi or English and JainGPT will answer from the scripture knowledge base.',
          '',
          '• /start — Welcome message',
          '• /clear — Clear conversation memory',
          '• Web version: https://realjainism.bot.cd/chat',
        ].join('\n')
      );
      return NextResponse.json({ ok: true });
    }

    if (text === '/clear') {
      await clearJainGPTMemory();
      await sendTelegramMessage(token, chatId, '🧹 Conversation memory cleared. Feel free to ask a fresh question!');
      return NextResponse.json({ ok: true });
    }

    // Show typing indicator and query shared JainGPT engine
    await sendTelegramAction(token, chatId, 'typing');
    const result = await askJainGPT(text);
    await sendTelegramMessage(token, chatId, result.answer);

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('Telegram webhook error:', err);
    // Return 200 so Telegram does not repeatedly redeliver a malformed update
    return NextResponse.json({ ok: true });
  }
}
