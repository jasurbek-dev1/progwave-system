// Paste your Telegram Bot Token here after creating a bot via @BotFather
const BOT_TOKEN = 'YOUR_BOT_TOKEN_HERE';
// Link to your Telegram channel or admin contact for the inline keyboard button
const ADMIN_CONTACT_URL = 'https://t.me/your_admin_username';
// Link for the rating / review button (e.g., Google Maps or your channel)
const RATING_URL = 'https://t.me/your_channel_username';

const BASE_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

export interface TelegramSendResult {
  ok: boolean;
  error?: string;
}

export async function sendOrderConfirmation(
  chatId: string,
  deliveryTimeMinutes: number,
  orderType: 'delivery' | 'pickup'
): Promise<TelegramSendResult> {
  if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
    console.warn('[Telegram] Bot token not configured. Skipping Telegram notification.');
    return { ok: false, error: 'Bot token not configured' };
  }

  const deliveryText =
    orderType === 'delivery'
      ? `Taomingiz *${deliveryTimeMinutes} daqiqada* yetkazib beriladi.`
      : `Taomingiz *${deliveryTimeMinutes} daqiqada* tayyor bo'ladi. Iltimos, kelib oling!`;

  const messageText =
    `🎉 *Buyurtmangiz tasdiqlandi!*\n\n` +
    `${deliveryText}\n\n` +
    `Xizmatimizdan foydalanganingiz uchun rahmat! 🙏`;

  const payload = {
    chat_id: chatId,
    text: messageText,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '⭐ Kafeni baholash',
            url: RATING_URL,
          },
          {
            text: '📞 Admin bilan bog\'lanish',
            url: ADMIN_CONTACT_URL,
          },
        ],
      ],
    },
  };

  try {
    const response = await fetch(`${BASE_URL}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!data.ok) {
      console.error('[Telegram] API error:', data);
      return { ok: false, error: data.description ?? 'Unknown error' };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    console.error('[Telegram] Fetch error:', message);
    return { ok: false, error: message };
  }
}

export async function sendOrderAlert(
  chatId: string,
  customerName: string,
  totalAmount: number
): Promise<TelegramSendResult> {
  if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
    return { ok: false, error: 'Bot token not configured' };
  }

  const text =
    `📦 *Yangi buyurtma keldi!*\n\n` +
    `👤 Mijoz: *${customerName}*\n` +
    `💰 Jami: *${totalAmount.toLocaleString('uz-UZ')} so'm*`;

  try {
    const response = await fetch(`${BASE_URL}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });
    const data = await response.json();
    return { ok: data.ok, error: data.description };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}
