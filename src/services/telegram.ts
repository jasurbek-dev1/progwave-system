// @BotFather bergan tokenni aynan shu yerga qo'ying
const BOT_TOKEN = '8975125693:AAGSgcqj1w-BETn2IaR5ss8pfyKoZtazRgw';

// Admin bilan bog'lanish linki
const ADMIN_CONTACT_URL = 'https://t.me/dasturchi_27';

// Baholash yoki kanal linki (ixtiyoriy)
const RATING_URL = 'https://t.me/lutfiddinov_dev';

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
  
  // Shunchaki token kiritilganini tekshiramiz (ortiqcha taqqoslash olib tashlandi)
  if (!BOT_TOKEN) {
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
  
  // Bu yerda ham ortiqcha shart olib tashlandi
  if (!BOT_TOKEN) {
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