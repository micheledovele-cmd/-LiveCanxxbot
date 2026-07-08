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
      padding: 1.5rem;
    }
    .neon-title {
      font-size: clamp(1.5rem, 5vw, 2.6rem);
      font-weight: 900;
      color: #ff0080;
      text-shadow: 0 0 8px #ff0080, 0 0 22px #ff0080, 0 0 45px #ff0080;
      animation: pulse 1.4s ease-in-out infinite;
      margin-bottom: 0.75rem;
      line-height: 1.2;
    }
    .subtitle {
      font-size: clamp(0.9rem, 3vw, 1.15rem);
      color: #cc00ff;
      text-shadow: 0 0 8px #cc00ff;
      margin-bottom: 2rem;
    }
    .status-wrap {
      margin-bottom: 1.5rem;
      min-height: 3rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #2a002a;
      border-top-color: #ff0080;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .status-msg {
      font-size: clamp(0.85rem, 2.5vw, 1rem);
      color: #ff99cc;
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
      transition: width 0.6s ease;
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
      0%, 100% { opacity: 1; } 50% { opacity: 0.75; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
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

  <div class="status-wrap">
    <div class="spinner" id="spinner"></div>
    <div class="status-msg" id="statusMsg">Carregando anúncio...</div>
  </div>

  <div class="loading-bar"><div class="loading-fill" id="bar"></div></div>
  <button class="btn" id="goBtn" onclick="goNow()">🔥 ENTRAR AGORA — GRÁTIS 🔥</button>

  <!-- SDK Monetag — carrega de forma síncrona no <body> -->
  <script src="https://libtl.com/sdk.js" data-zone="11227141" data-sdk="show_11227141"></script>

  <script>
    var destination = '${STRIPCHAT_URL}';
    var bar         = document.getElementById('bar');
    var statusMsg   = document.getElementById('statusMsg');
    var spinner     = document.getElementById('spinner');
    var goBtn       = document.getElementById('goBtn');

    function goNow() {
      window.location.href = destination;
    }

    function showButton(msg) {
      spinner.style.display = 'none';
      statusMsg.textContent = msg || '✅ Pronto! Entra agora 😈';
      bar.style.width = '100%';
      goBtn.style.display = 'inline-block';
    }

    function setProgress(pct, msg) {
      bar.style.width = pct + '%';
      if (msg) statusMsg.textContent = msg;
    }

    function launchAd() {
      setProgress(50, '🔥 Abrindo anúncio...');

      if (typeof show_11227141 !== 'function') {
        // SDK não carregou (bloqueado, sem rede, etc.) — vai direto
        showButton('⚡ Entrando...');
        setTimeout(goNow, 1000);
        return;
      }

      setProgress(70, '📺 Assista rapidinho e entra na câmera!');

      show_11227141('pop')
        .then(function () {
          // Anúncio exibido com sucesso — redireciona
          setProgress(100, '✅ Obrigada! Agora entra na câmera 🔥');
          spinner.style.display = 'none';
          setTimeout(goNow, 1500);
        })
        .catch(function (e) {
          // Erro ou popup bloqueado — mostra botão manual
          console.warn('Monetag error:', e);
          showButton('⚡ Clique para entrar!');
        });
    }

    // Polling: espera show_11227141 ficar disponível (SDK assíncrono)
    // Tenta a cada 100ms por no máximo 6 segundos
    var pollStart   = Date.now();
    var pollTimeout = 6000;

    setProgress(20, 'Carregando anúncio...');

    var pollInterval = setInterval(function () {
      if (typeof show_11227141 === 'function') {
        clearInterval(pollInterval);
        launchAd();
      } else if (Date.now() - pollStart >= pollTimeout) {
        clearInterval(pollInterval);
        // SDK demorou demais — vai direto
        showButton('⚡ Entrando...');
        setTimeout(goNow, 800);
      }
    }, 100);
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
