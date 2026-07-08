import { Telegraf, Markup } from "telegraf";
import { logger } from "./lib/logger";

const BOT_TOKEN = process.env["BOT_TOKEN"];
const NOTIFY_GROUP = process.env["NOTIFY_GROUP"] || "@LiveCanxxbot";

const getBaseUrl = () => {
  const domains = process.env["REPLIT_DOMAINS"];
  if (domains) return `https://${domains.split(",")[0]}`;
  const dev = process.env["REPLIT_DEV_DOMAIN"];
  if (dev) return `https://${dev}`;
  return "";
};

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

  bot.start(async (ctx) => {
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
  });

  for (const girl of girls) {
    bot.action(`girl_${girl.id}`, async (ctx) => {
      try {
        await ctx.answerCbQuery("🔥 Abrindo câmera ao vivo...");

        const baseUrl = getBaseUrl();
        const redirectUrl = `${baseUrl}/api/r/${girl.id}`;

        await ctx.replyWithHTML(
          `😈 <b>${girlDisplayName[girl.id]} te esperando!</b>\n\n` +
            `🔥 Clique para ver AO VIVO agora:\n\n` +
            `👉 <a href="${redirectUrl}">${redirectUrl}</a>\n\n` +
            `⚡ <i>100% GRÁTIS — entra logo!</i>`,
          { link_preview_options: { is_disabled: false } },
        );

        // Notifica o grupo
        try {
          const user = ctx.from;
          const name = user?.username
            ? `@${user.username}`
            : (user?.first_name ?? "Alguém");
          const msg =
            `🔔 <b>Clique registrado!</b>\n` +
            `👤 Usuário: ${name}\n` +
            `💋 Categoria: <b>${girlDisplayName[girl.id]}</b>\n` +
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

  void bot
    .launch()
    .then(() => {
      logger.info("Bot do Telegram iniciado com sucesso");
    })
    .catch((err: unknown) => {
      logger.error({ err }, "Falha ao iniciar bot do Telegram");
    });

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));

  return bot;
}
