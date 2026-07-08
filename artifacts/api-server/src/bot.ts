import { Telegraf, Markup } from "telegraf";
import { logger } from "./lib/logger";

const BOT_TOKEN = process.env["BOT_TOKEN"];
const NOTIFY_GROUP = process.env["NOTIFY_GROUP"] || "@LiveCanxxbot";

/** Escapa caracteres especiais de HTML para uso em parse_mode: "HTML" */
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
  // Fallback — relative link still works when opened inside a browser context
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

export function startBot() {
  if (!BOT_TOKEN) {
    logger.warn("BOT_TOKEN não definido — bot do Telegram não será iniciado");
    return null;
  }

  const bot = new Telegraf(BOT_TOKEN);

  // Handler global de erros — evita crashes silenciosos
  bot.catch((err: unknown, ctx) => {
    logger.error(
      { err, updateType: ctx.updateType },
      "Erro não tratado no bot",
    );
  });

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
    } catch (err) {
      logger.error({ err }, "Erro ao responder /start");
    }
  });

  for (const girl of girls) {
    bot.action(`girl_${girl.id}`, async (ctx) => {
      try {
        await ctx.answerCbQuery("🔥 Abrindo câmera ao vivo...");

        const baseUrl = getBaseUrl();
        const redirectUrl = `${baseUrl}/api/r/${girl.id}`;
        const name = girlDisplayName[girl.id] ?? girl.id;

        await ctx.replyWithHTML(
          `😈 <b>${escapeHtml(name)} te esperando!</b>\n\n` +
            `🔥 Clique para ver AO VIVO agora:\n\n` +
            `👉 <a href="${redirectUrl}">${redirectUrl}</a>\n\n` +
            `⚡ <i>100% GRÁTIS — entra logo!</i>`,
          { link_preview_options: { is_disabled: false } },
        );

        // Notifica o grupo — usa texto simples para evitar erro de HTML
        try {
          const user = ctx.from;
          const rawName = user?.username
            ? `@${user.username}`
            : (user?.first_name ?? "Alguém");
          const safeName = escapeHtml(rawName);

          const msg =
            `🔔 <b>Clique registrado!</b>\n` +
            `👤 Usuário: ${safeName}\n` +
            `💋 Categoria: <b>${escapeHtml(name)}</b>\n` +
            `🕐 ${new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`;

          await bot.telegram.sendMessage(NOTIFY_GROUP, msg, {
            parse_mode: "HTML",
          });
        } catch (notifyErr) {
          logger.warn({ err: notifyErr }, "Falha ao notificar grupo");
        }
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
