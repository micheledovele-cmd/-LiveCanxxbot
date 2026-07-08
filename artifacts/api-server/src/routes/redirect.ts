import { Router } from "express";

const router = Router();

const STRIPCHAT_URL = "https://pt.stripchat.com/";

const girlNames: Record<string, string> = {
  loira: "Loira Peituda",
  morena: "Morena Bunduda",
  ruiva: "Ruiva Safada",
  asiatica: "Asiática Safada",
  negra: "Negra Escultural",
};

function buildPage(girlName: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${girlName} AO VIVO 🔥</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #050008;
      color: #fff;
      font-family: 'Arial Black', Arial, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      text-align: center;
      padding: 1rem;
    }
    .neon-title {
      font-size: clamp(1.6rem, 5vw, 2.8rem);
      font-weight: 900;
      color: #ff0080;
      text-shadow: 0 0 8px #ff0080, 0 0 20px #ff0080, 0 0 40px #ff0080;
      animation: pulse 1.4s ease-in-out infinite;
      margin-bottom: 0.75rem;
      line-height: 1.2;
    }
    .subtitle {
      font-size: clamp(0.9rem, 3vw, 1.2rem);
      color: #cc00ff;
      text-shadow: 0 0 8px #cc00ff;
      margin-bottom: 2rem;
    }
    .status-msg {
      font-size: clamp(0.9rem, 2.5vw, 1.1rem);
      color: #ff99cc;
      max-width: 380px;
      margin-bottom: 1.5rem;
      min-height: 1.5em;
    }
    .loading-bar {
      width: min(320px, 90vw);
      height: 10px;
      background: #1a001a;
      border-radius: 5px;
      overflow: hidden;
      border: 1px solid #ff0080;
      margin: 0 auto 2rem;
    }
    .loading-fill {
      height: 100%;
      background: linear-gradient(90deg, #ff0080, #cc00ff, #ff3300);
      width: 0%;
      transition: width 0.5s ease;
    }
    .btn {
      display: none;
      padding: 1rem 2.5rem;
      background: linear-gradient(135deg, #ff0080, #cc00ff);
      color: #fff;
      font-size: 1.2rem;
      font-weight: 900;
      border-radius: 50px;
      text-decoration: none;
      box-shadow: 0 0 20px #ff0080, 0 0 40px #cc00ff;
      animation: btnPulse 1s ease-in-out infinite;
      letter-spacing: 0.5px;
      cursor: pointer;
      border: none;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.75; }
    }
    @keyframes btnPulse {
      0%, 100% { box-shadow: 0 0 20px #ff0080, 0 0 40px #cc00ff; transform: scale(1); }
      50% { box-shadow: 0 0 35px #ff0080, 0 0 60px #cc00ff, 0 0 80px #ff3300; transform: scale(1.03); }
    }
  </style>
</head>
<body>
  <div class="neon-title">🔥 ${girlName.toUpperCase()}<br>AO VIVO AGORA 🔥</div>
  <div class="subtitle">Preparando sua transmissão... 😈</div>
  <div class="status-msg" id="statusMsg">Carregando anúncio...</div>
  <div class="loading-bar"><div class="loading-fill" id="bar"></div></div>
  <button class="btn" id="goBtn" onclick="goNow()">🔥 ENTRAR AGORA — GRÁTIS 🔥</button>

  <!-- Monetag SDK -->
  <script src='//libtl.com/sdk.js' data-zone='11227141' data-sdk='show_11227141'></script>

  <script>
    var bar = document.getElementById('bar');
    var statusMsg = document.getElementById('statusMsg');
    var goBtn = document.getElementById('goBtn');
    var destination = '${STRIPCHAT_URL}';

    function goNow() {
      window.location.href = destination;
    }

    function showEnterButton(msg) {
      statusMsg.textContent = msg || '✅ Pronto! Entra agora 😈';
      bar.style.width = '100%';
      goBtn.style.display = 'inline-block';
    }

    function runAd() {
      statusMsg.textContent = 'Assista rapidinho e entra na câmera 🔥';
      bar.style.width = '40%';

      // Verifica se o SDK carregou
      if (typeof show_11227141 !== 'function') {
        // SDK não carregou — vai direto
        showEnterButton();
        setTimeout(goNow, 1500);
        return;
      }

      bar.style.width = '60%';

      show_11227141('pop')
        .then(function() {
          // Anúncio exibido/fechado com sucesso
          bar.style.width = '100%';
          statusMsg.textContent = '✅ Obrigada! Agora entra na minha câmera 🔥';
          goBtn.style.display = 'inline-block';
          // Redireciona automaticamente após 2s
          setTimeout(goNow, 2000);
        })
        .catch(function(e) {
          // Erro no anúncio — redireciona mesmo assim
          console.log('Ad error:', e);
          showEnterButton();
          setTimeout(goNow, 1500);
        });
    }

    // Aguarda o SDK carregar, com fallback de 4s
    var sdkTimeout = setTimeout(function() {
      runAd();
    }, 500);

    // Se o script já carregou de forma síncrona, roda imediatamente
    if (document.readyState === 'complete') {
      clearTimeout(sdkTimeout);
      runAd();
    } else {
      window.addEventListener('load', function() {
        clearTimeout(sdkTimeout);
        runAd();
      });
    }
  </script>
</body>
</html>`;
}

router.get("/r/:girl", (req, res) => {
  const girl = req.params["girl"] ?? "";
  const girlName = girlNames[girl] ?? "Gostosa";
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(buildPage(girlName));
});

export default router;
