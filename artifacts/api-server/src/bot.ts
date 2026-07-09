import path from "path";
import { fileURLToPath } from "url";
import { Telegraf, Markup, Input } from "telegraf";
import { logger } from "./lib/logger";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMO_PHOTO = path.resolve(__dirname, "../assets/promo.jpg");

const BOT_TOKEN = process.env["BOT_TOKEN"];
const NOTIFY_GROUP = process.env["NOTIFY_GROUP"] || "";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getBaseUrl(): string {
  const domains = process.env["REPLIT_DOMAINS"];
  if (domains) return `https://${domains.split(",")[0]}`;
  const dev = process.env["REPLIT_DEV_DOMAIN"];
  if (dev) return `https://${dev}`;
  return "";
}

const girls = [
  { id: "loira",    label: "👱‍♀️ Loira Peituda AO VIVO AGORA 🔥" },
  { id: "morena",   label: "🍑 Morena Bunduda AO VIVO AGORA 🔥" },
  { id: "ruiva",    label: "❤️ Ruiva Safada AO VIVO AGORA 🔥" },
  { id: "asiatica", label: "🌸 Asiática Gostosa AO VIVO AGORA 🔥" },
  { id: "negra",    label: "💋 Negra Escultural AO VIVO AGORA 🔥" },
] as const;

const girlDisplayName: Record<string, string> = {
  loira:    "Loira Peituda",
  morena:   "Morena Bunduda",
  ruiva:    "Ruiva Safada",
  asiatica: "Asiática Gostosa",
  negra:    "Negra Escultural",
};

const WELCOME_CAPTION =
  `🔥🔥🔥 <b>OI GOSTOSO... TÔ TE ESPERANDO</b> 🔥🔥🔥\n\n` +
  `Tô aqui <b>pelada e molhada</b> agora mesmo na câmera...\n` +
  `Só esperando você entrar pra gente se divertir 😈\n\n` +
  `👇 <b>Escolhe qual você quer ver ao vivo agora:</b>\n` +
  `━━━━━━━━━━━━━━━━━━━━━\n` +
  `💦 <i>Acesso 100% GRÁTIS — só precisa assistir 1 anúncio rapidinho</i>\n` +
  `⚡ <i>Câmeras ao vivo • Sem censura • Agora mesmo</i>\n` +
  `━━━━━━━━━━━━━━━━━━━━━`;

async function sendNotification(bot: Telegraf, message: string): Promise<void> {
  if (!NOTIFY_GROUP) {
    logger.warn("NOTIFY_GROUP não configurado — notificação ignorada");
    return;
  }
  try {
    await bot.telegram.sendMessage(NOTIFY_GROUP, message, { parse_mode: "HTML" });
  } catch (err) {
    logger.warn({ err, group: NOTIFY_GROUP }, "Falha ao enviar notificação");
  }
}

function formatUser(from: { id: number; first_name?: string; last_name?: string; username?: string } | undefined): string {
  if (!from) return "Desconhecido";
  const name = [from.first_name, from.last_name].filter(Boolean).join(" ");
  const username = from.username ? ` (@${from.username})` : "";
  return `${escapeHtml(name)}${username} [<code>${from.id}</code>]`;
}

export function startBot() {
  if (!BOT_TOKEN) {
    logger.warn("BOT_TOKEN não definido — bot não será iniciado");
    return null;
  }

  const bot = new Telegraf(BOT_TOKEN);

  bot.catch((err: unknown, ctx) => {
    logger.error({ err, updateType: ctx.updateType }, "Erro no bot");
  });

  // ─── /chatid ─────────────────────────────────────────────────────────────
  bot.command("chatid", async (ctx) => {
    const id = ctx.chat.id;
    const title = "title" in ctx.chat ? (ctx.chat.title ?? "—") : "—";
    await ctx.replyWithHTML(
      `🆔 <b>Chat ID:</b> <code>${id}</code>\n📌 <b>Nome:</b> ${escapeHtml(title)}\n📁 <b>Tipo:</b> ${ctx.chat.type}`
    );
    logger.info({ chatId: id, title, type: ctx.chat.type }, "/chatid");
  });

  // ─── /start ──────────────────────────────────────────────────────────────
  bot.start(async (ctx) => {
    try {
      const keyboard = Markup.inlineKeyboard(
        girls.map((g) => [Markup.button.callback(g.label, `girl_${g.id}`)])
      );

      // Envia a foto com a legenda persuasiva e os botões
      await ctx.replyWithPhoto(Input.fromLocalFile(PROMO_PHOTO), {
        caption: WELCOME_CAPTION,
        parse_mode: "HTML",
        ...keyboard,
      });

      // Notificação: novo usuário
      const userInfo = formatUser(ctx.from);
      const now = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
      await sendNotification(
        bot,
        `🆕 <b>Novo usuário entrou!</b>\n👤 ${userInfo}\n🕐 ${now}`
      );
    } catch (err) {
      logger.error({ err }, "Erro no /start");
    }
  });

  // ─── Botões de categoria ──────────────────────────────────────────────────
  for (const girl of girls) {
    bot.action(`girl_${girl.id}`, async (ctx) => {
      try {
        await ctx.answerCbQuery("🔥 Abrindo ao vivo...");

        const baseUrl = getBaseUrl();
        const redirectUrl = `${baseUrl}/api/r/${girl.id}`;
        const name = girlDisplayName[girl.id] ?? girl.id;

        await ctx.replyWithHTML(
          `😈 <b>${escapeHtml(name)} tá te esperando AGORA!</b>\n\n` +
          `🔥 Câmera ao vivo • sem censura • 100% grátis\n\n` +
          `📺 <b>Passo 1:</b> Clica no link abaixo\n` +
          `✅ <b>Passo 2:</b> Assiste o anúncio rapidinho\n` +
          `💦 <b>Passo 3:</b> Acesso liberado na câmera!\n\n` +
          `👉 <a href="${redirectUrl}">${redirectUrl}</a>\n\n` +
          `⚡ <i>Abre agora antes que ela saia da câmera!</i>`
        );

        // Notificação: clique
        const userInfo = formatUser(ctx.from);
        const now = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
        await sendNotification(
          bot,
          `🔔 <b>Clique em botão!</b>\n👤 ${userInfo}\n💋 Categoria: <b>${escapeHtml(name)}</b>\n🔗 ${redirectUrl}\n🕐 ${now}`
        );
      } catch (err) {
        logger.error({ err }, "Erro no botão");
      }
    });
  }

  logger.info("Iniciando bot do Telegram...");
  void bot.launch().catch((err: unknown) => {
    logger.error({ err }, "Falha ao iniciar bot");
  });
  logger.info({ username: "LiveCanxxbot" }, "Bot rodando");

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));

  return bot;
}
