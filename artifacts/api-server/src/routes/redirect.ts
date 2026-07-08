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
      font-size: clamp(0.9rem, 3vw, 1.1rem);
      color: #cc00ff;
      text-shadow: 0 0 8px #cc00ff;
      margin-bottom: 0.5rem;
    }
    .hint {
      font-size: 0.85rem;
      color: #ff6699;
      margin-bottom: 2rem;
      opacity: 0.8;
    }
    /* STEP 1: botão para assistir o anúncio */
    #step1 { display: flex; flex-direction: column; align-items: center; gap: 1.2rem; }
    .ad-label {
      font-size: 0.95rem;
      color: #ff99cc;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .btn-ad {
      padding: 1.1rem 2.8rem;
      background: linear-gradient(135deg, #cc00ff, #ff0080);
      color: #fff;
      font-size: 1.15rem;
      font-weight: 900;
      border-radius: 50px;
      border: none;
      cursor: pointer;
      box-shadow: 0 0 25px #cc00ff, 0 0 50px #ff0080;
      animation: btnPulse 1.1s ease-in-out infinite;
      letter-spacing: 0.5px;
      transition: opacity 0.2s;
    }
    .btn-ad:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      animation: none;
    }

    /* STEP 2: aguardando anúncio */
    #step2 { display: none; flex-direction: column; align-items: center; gap: 1rem; }
    .spinner {
      width: 48px; height: 48px;
      border: 5px solid #2a002a;
      border-top-color: #ff0080;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .waiting-msg {
      font-size: 1rem;
      color: #ff99cc;
    }

    /* STEP 3: botão final para entrar no site */
    #step3 { display: none; flex-direction: column; align-items: center; gap: 1rem; }
    .success-msg {
      font-size: 1rem;
      color: #00ff99;
      text-shadow: 0 0 8px #00ff99;
    }
    .btn-enter {
      padding: 1.1rem 2.8rem;
      background: linear-gradient(135deg, #ff0080, #ff3300);
      color: #fff;
      font-size: 1.25rem;
      font-weight: 900;
      border-radius: 50px;
      border: none;
      cursor: pointer;
      box-shadow: 0 0 25px #ff0080, 0 0 50px #ff3300;
      animation: btnPulse 1s ease-in-out infinite;
      letter-spacing: 0.5px;
      text-decoration: none;
      display: inline-block;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; } 50% { opacity: 0.75; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @keyframes btnPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); }
    }
  </style>
</head>
<body>
  <div class="neon-title">🔥 ${girlName.toUpperCase()}<br>AO VIVO AGORA 🔥</div>
  <div class="subtitle">Câmera pronta te esperando! 😈</div>
  <div class="hint">Assista o anúncio rapidinho para liberar o acesso grátis</div>

  <!-- PASSO 1: Clique para assistir anúncio -->
  <div id="step1">
    <div class="ad-label">📺 Passo 1 de 2 — Assistir anúncio</div>
    <button class="btn-ad" id="btnAd" onclick="startAd()">
      📺 ASSISTIR ANÚNCIO E ENTRAR GRÁTIS 🔥
    </button>
  </div>

  <!-- PASSO 2: Aguardando anúncio terminar -->
  <div id="step2">
    <div class="spinner"></div>
    <div class="waiting-msg" id="waitMsg">Abrindo anúncio...</div>
  </div>

  <!-- PASSO 3: Acesso liberado -->
  <div id="step3">
    <div class="success-msg">✅ Anúncio concluído! Acesso liberado 🔥</div>
    <a href="${STRIPCHAT_URL}" class="btn-enter">
      🔥 ENTRAR NA CÂMERA AGORA — GRÁTIS 🔥
    </a>
  </div>

  <!-- SDK Monetag — carregado antes dos scripts -->
  <script src="https://libtl.com/sdk.js" data-zone="11227141" data-sdk="show_11227141"></script>

  <script>
    var destination = '${STRIPCHAT_URL}';

    function show(id) {
      document.getElementById('step1').style.display = 'none';
      document.getElementById('step2').style.display = 'none';
      document.getElementById('step3').style.display = 'none';
      document.getElementById(id).style.display = 'flex';
    }

    function goNow() {
      window.location.href = destination;
    }

    function startAd() {
      // Desabilita o botão imediatamente para evitar duplo clique
      var btn = document.getElementById('btnAd');
      btn.disabled = true;

      // Verifica se o SDK carregou
      if (typeof show_11227141 !== 'function') {
        // SDK não disponível — vai direto (pode ser ad blocker)
        show('step3');
        setTimeout(goNow, 2000);
        return;
      }

      // Mostra "aguardando anúncio"
      show('step2');
      document.getElementById('waitMsg').textContent = 'Abrindo anúncio... não feche a janela!';

      // Dispara o anúncio — DENTRO do clique (necessário para popup não ser bloqueado)
      show_11227141('pop')
        .then(function () {
          // Anúncio concluído → libera acesso
          show('step3');
          // Redireciona automaticamente em 3s
          setTimeout(goNow, 3000);
        })
        .catch(function (e) {
          console.warn('Monetag error:', e);
          // Popup bloqueado ou erro → mostra passo 3 mesmo assim
          show('step3');
          setTimeout(goNow, 2000);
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
