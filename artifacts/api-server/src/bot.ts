import { Telegraf, Markup } from "telegraf";
import { logger } from "./lib/logger";

const BOT_TOKEN = process.env["BOT_TOKEN"];
// Pode ser um @username de grupo/canal ou um chat ID numérico (ex: -1001234567890)
const NOTIFY_GROUP = process.env["NOTIFY_GROUP"] || "";

/** Escapa caracteres especiais de HTML para uso em parse_mode:"HTML" */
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
  { id: "loira", label: "👱‍♀️ Ver Loira Peituda AO VIVO AGORA 🔥" },
  { id: "morena", label: "🍑 Ver Morena Bunduda AO VIVO AGORA 🔥" },
  { id: "ruiva", label: "❤️ Ver Ruiva Safada AO VIVO AGORA 🔥" },
  { id: "asiatica", label: "🌸 Ver Asiática Safada AO VIVO AGORA 🔥" },
  { id: "negra", label: "💋 Ver Negra Escultural AO VIVO AGORA 🔥" },
] as const;

const girlDisplayName: Record<string, string> = {
  loira: "Loira Peituda",
  morena: "Morena Bunduda",
  ruiva: "Ruiva Safada",
  asiatica: "Asiática Safada",
  negra: "Negra Escultural",
};

async function sendNotification(
  bot: Telegraf,
  message: string,
): Promise<void> {
  if (!NOTIFY_GROUP) {
    logger.warn("NOTIFY_GROUP não configurado — notificação ignorada");
    return;
  }
  try {
    await bot.telegram.sendMessage(NOTIFY_GROUP, message, {
      parse_mode: "HTML",
    });
  } catch (err) {
    logger.warn({ err, group: NOTIFY_GROUP }, "Falha ao enviar notificação");
  }
}

function formatUser(from: {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
} | undefined): string {
  if (!from) return "Desconhecido";
  const name = [from.first_name, from.last_name].filter(Boolean).join(" ");
  const username = from.username ? ` (@${from.username})` : "";
  return `${escapeHtml(name)}${username} [<code>${from.id}</code>]`;
}

export function startBot() {
  if (!BOT_TOKEN) {
    logger.warn("BOT_TOKEN não definido — bot do Telegram não será iniciado");
    return null;
  }

  const bot = new Telegraf(BOT_TOKEN);

  // Handler global de erros
  bot.catch((err: unknown, ctx) => {
    logger.error(
      { err, updateType: ctx.updateType },
      "Erro não tratado no bot",
    );
  });

  // ─── /chatid — envia o chat ID do grupo onde o comando foi usado ───────────
  // Use este comando no grupo de notificações para descobrir o chat ID.
  bot.command("chatid", async (ctx) => {
    const chatId = ctx.chat.id;
    const chatTitle = escapeHtml(
      "title" in ctx.chat ? (ctx.chat.title ?? "—") : "—",
    );
    await ctx.replyWithHTML(
      `🆔 <b>Chat ID:</b> <code>${chatId}</code>\n` +
        `📌 <b>Nome:</b> ${chatTitle}\n` +
        `📁 <b>Tipo:</b> ${ctx.chat.type}`,
    );
    // Loga no servidor também
    logger.info(
      { chatId, chatTitle, chatType: ctx.chat.type },
      "Comando /chatid recebido",
    );
  });

  // ─── /start — mensagem de boas-vindas com botões ───────────────────────────
  bot.start(async (ctx) => {
    try {
      const keyboard = Markup.inlineKeyboard(
        girls.map((g) => [Markup.button.callback(g.label, `girl_${g.id}`)]),
      );

      await ctx.replyWithHTML(
        `🔥 <b>AO VIVO AGORA</b> 🔥\n\n` +
          `Venha me ver pelada e molhada te esperando no site <b>100% GRÁTIS!</b>\n\n` +
          `Assista o anúncio da Monetag rapidinho e entra na minha câmera ao vivo 😈\n\n` +
          `👇 <b>Escolha qual você quer ver:</b>`,
        keyboard,
      );

      // Notificação: novo usuário entrou
      const userInfo = formatUser(ctx.from);
      const now = new Date().toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
      });
      await sendNotification(
        bot,
        `🆕 <b>Novo usuário entrou!</b>\n` +
          `👤 ${userInfo}\n` +
          `🕐 ${now}`,
      );
    } catch (err) {
      logger.error({ err }, "Erro ao responder /start");
    }
  });

  // ─── Clique nos botões de categoria ──────────────────────────────────────
  for (const girl of girls) {
    bot.action(`girl_${girl.id}`, async (ctx) => {
      try {
        await ctx.answerCbQuery("🔥 Abrindo câmera ao vivo...");

        const baseUrl = getBaseUrl();
        const redirectUrl = `${baseUrl}/api/r/${girl.id}`;
        const name = girlDisplayName[girl.id] ?? girl.id;

        await ctx.replyWithHTML(
          `😈 <b>${escapeHtml(name)} te esperando!</b>\n\n` +
            `🔥 Clique para ver AO VIVO + anúncio:\n\n` +
            `👉 <a href="${redirectUrl}">${redirectUrl}</a>\n\n` +
            `⚡ <i>100% GRÁTIS — entra logo!</i>`,
          { link_preview_options: { is_disabled: false } },
        );

        // Notificação: clique no botão
        const userInfo = formatUser(ctx.from);
        const now = new Date().toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        });
        await sendNotification(
          bot,
          `🔔 <b>Clique em botão!</b>\n` +
            `👤 ${userInfo}\n` +
            `💋 Categoria: <b>${escapeHtml(name)}</b>\n` +
            `🔗 <a href="${redirectUrl}">Link gerado</a>\n` +
            `🕐 ${now}`,
        );
      } catch (err) {
        logger.error({ err }, "Erro ao processar clique no botão");
      }
    });
  }

  logger.info("Iniciando bot do Telegram...");

  void bot.launch().catch((err: unknown) => {
    logger.error({ err }, "Falha ao iniciar bot do Telegram");
  });

  logger.info({ username: "LiveCanxxbot" }, "Bot do Telegram rodando");

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));

  return bot;
}
