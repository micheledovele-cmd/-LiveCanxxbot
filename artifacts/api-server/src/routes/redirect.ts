import { Router } from "express";

const router = Router();

const STRIPCHAT_URL = "https://pt.stripchat.com/";

const girlNames: Record<string, string> = {
  loira:    "Loira Peituda",
  morena:   "Morena Bunduda",
  ruiva:    "Ruiva Safada",
  asiatica: "Asiática Safada",
  negra:    "Negra Escultural",
};

function buildPage(girlName: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${girlName} AO VIVO 🔥</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;900&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }

    body {
      background: #07000f;
      color: #fff;
      font-family: 'Montserrat', 'Arial Black', Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      text-align: center;
      overflow-x: hidden;
    }

    /* ── fundo com brilho neon ── */
    body::before {
      content:'';
      position:fixed; inset:0;
      background: radial-gradient(ellipse at 50% 0%, #3d004d44 0%, transparent 70%),
                  radial-gradient(ellipse at 80% 100%, #ff008033 0%, transparent 60%);
      pointer-events:none;
    }

    /* ── cabeçalho ── */
    .crown { font-size: 2.4rem; margin-bottom:.4rem; animation: bounce 1s infinite; }

    .girl-name {
      font-size: clamp(1.8rem, 7vw, 3rem);
      font-weight: 900;
      color: #ff0080;
      text-shadow: 0 0 10px #ff0080, 0 0 30px #ff0080, 0 0 60px #ff0080;
      line-height: 1.1;
      margin-bottom: .3rem;
      animation: flicker 3s ease-in-out infinite;
    }

    .live-badge {
      display: inline-flex;
      align-items: center;
      gap: .4rem;
      background: #ff0000;
      color: #fff;
      font-size: .75rem;
      font-weight: 900;
      letter-spacing: 2px;
      padding: .3rem .9rem;
      border-radius: 20px;
      margin-bottom: 1rem;
      box-shadow: 0 0 12px #ff0000;
      animation: livePulse 1.2s ease-in-out infinite;
    }
    .live-dot {
      width: 8px; height: 8px;
      background: #fff;
      border-radius: 50%;
      animation: livePulse 1.2s ease-in-out infinite;
    }

    .tease {
      font-size: clamp(.9rem, 3.5vw, 1.1rem);
      color: #ffaadd;
      margin-bottom: .5rem;
      line-height: 1.5;
    }

    /* ── card de instrução ── */
    .card {
      background: linear-gradient(135deg, #1a0025cc, #0d001acc);
      border: 1px solid #ff008055;
      border-radius: 20px;
      padding: 1.5rem 1.8rem;
      margin: 1.2rem 0;
      max-width: 420px;
      width: 100%;
      box-shadow: 0 0 30px #ff008022;
    }

    .steps-title {
      font-size: .8rem;
      color: #cc00ff;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 1rem;
    }

    .step-row {
      display: flex;
      align-items: center;
      gap: .9rem;
      margin-bottom: .75rem;
      text-align: left;
    }
    .step-num {
      width: 32px; height: 32px;
      min-width: 32px;
      background: linear-gradient(135deg,#cc00ff,#ff0080);
      border-radius: 50%;
      display: flex; align-items:center; justify-content:center;
      font-weight:900; font-size:.85rem;
      box-shadow: 0 0 10px #cc00ff;
    }
    .step-text {
      font-size: clamp(.82rem, 2.8vw, .95rem);
      color: #f0ccff;
      line-height: 1.4;
    }
    .step-text b { color:#fff; }

    /* ── timer de "ao vivo" ── */
    .viewer-count {
      font-size: .8rem;
      color: #ff6699;
      margin: .3rem 0 1.2rem;
    }
    .viewer-count span { color:#ff0080; font-weight:900; }

    /* ── STEP 1: botão principal ── */
    #step1 { display:flex; flex-direction:column; align-items:center; }

    .btn-ad {
      width: 100%;
      max-width: 380px;
      padding: 1.1rem 1.5rem;
      background: linear-gradient(135deg, #cc00ff, #ff0080);
      color: #fff;
      font-family: inherit;
      font-size: clamp(1rem, 4vw, 1.2rem);
      font-weight: 900;
      border-radius: 50px;
      border: none;
      cursor: pointer;
      box-shadow: 0 0 30px #cc00ff, 0 0 60px #ff008066;
      animation: btnPulse 1s ease-in-out infinite;
      letter-spacing: .5px;
      line-height: 1.3;
    }
    .btn-ad:active { transform: scale(.97); }

    .free-badge {
      margin-top: .7rem;
      font-size: .78rem;
      color: #00ff99;
      text-shadow: 0 0 8px #00ff99;
    }

    /* ── STEP 2: aguardando ── */
    #step2 { display:none; flex-direction:column; align-items:center; gap:1rem; }

    .ad-window-hint {
      background: #1a0025;
      border: 1px solid #cc00ff44;
      border-radius: 14px;
      padding: 1rem 1.4rem;
      max-width: 340px;
    }
    .ad-window-hint p { font-size:.88rem; color:#ffaadd; line-height:1.5; }
    .ad-window-hint b { color:#fff; }

    .spinner-wrap { display:flex; flex-direction:column; align-items:center; gap:.6rem; }
    .spinner {
      width:44px; height:44px;
      border:4px solid #2a002a;
      border-top-color:#ff0080;
      border-radius:50%;
      animation:spin .8s linear infinite;
    }
    .spin-label { font-size:.85rem; color:#ff99cc; }

    /* ── STEP 3: acesso liberado ── */
    #step3 { display:none; flex-direction:column; align-items:center; gap:.8rem; }

    .unlocked-title {
      font-size: clamp(1.3rem,5vw,1.8rem);
      font-weight: 900;
      color: #00ff99;
      text-shadow: 0 0 12px #00ff99, 0 0 30px #00ff99;
      animation: greenPulse 1.2s ease-in-out infinite;
    }
    .unlocked-sub {
      font-size: .9rem;
      color: #aaffcc;
      margin-bottom:.5rem;
    }

    .btn-enter {
      width: 100%;
      max-width: 380px;
      padding: 1.2rem 1.5rem;
      background: linear-gradient(135deg, #ff0080, #ff5500);
      color: #fff;
      font-family: inherit;
      font-size: clamp(1rem, 4vw, 1.25rem);
      font-weight: 900;
      border-radius: 50px;
      border: none;
      cursor: pointer;
      box-shadow: 0 0 35px #ff0080, 0 0 70px #ff550044;
      animation: btnPulse .9s ease-in-out infinite;
      letter-spacing: .5px;
      line-height: 1.3;
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .countdown {
      font-size: .82rem;
      color: #ffaadd;
    }
    .countdown b { color: #fff; }

    /* ── animações ── */
    @keyframes flicker {
      0%,95%,100% { opacity:1; }
      96% { opacity:.6; }
      97% { opacity:1; }
      98% { opacity:.7; }
    }
    @keyframes pulse {
      0%,100% { opacity:1; } 50% { opacity:.7; }
    }
    @keyframes livePulse {
      0%,100% { box-shadow:0 0 12px #ff0000; }
      50% { box-shadow:0 0 24px #ff0000; }
    }
    @keyframes bounce {
      0%,100% { transform:translateY(0); }
      50% { transform:translateY(-6px); }
    }
    @keyframes spin {
      to { transform:rotate(360deg); }
    }
    @keyframes btnPulse {
      0%,100% { transform:scale(1); box-shadow:0 0 30px #cc00ff,0 0 60px #ff008066; }
      50% { transform:scale(1.03); box-shadow:0 0 45px #cc00ff,0 0 90px #ff008099; }
    }
    @keyframes greenPulse {
      0%,100% { text-shadow:0 0 12px #00ff99,0 0 30px #00ff99; }
      50% { text-shadow:0 0 20px #00ff99,0 0 50px #00ff99; }
    }
  </style>
</head>
<body>

  <div class="crown">👑</div>
  <div class="girl-name">🔥 ${girlName.toUpperCase()} 🔥</div>
  <div class="live-badge"><div class="live-dot"></div> AO VIVO AGORA</div>

  <div class="tease">
    Ela tá na câmera <b>agora mesmo</b>...<br>
    molhada e esperando você entrar 😈💦
  </div>

  <div class="viewer-count">
    👁️ <span id="viewers">247</span> pessoas assistindo agora
  </div>

  <!-- PASSO A PASSO -->
  <div class="card">
    <div class="steps-title">⚡ Como liberar o acesso grátis</div>

    <div class="step-row">
      <div class="step-num">1</div>
      <div class="step-text">Clica no botão abaixo para <b>assistir o comercial</b> (abre numa nova janela)</div>
    </div>
    <div class="step-row">
      <div class="step-num">2</div>
      <div class="step-text">Aguarda o anúncio terminar — <b>não feche a janela!</b></div>
    </div>
    <div class="step-row">
      <div class="step-num">3</div>
      <div class="step-text">Clica em <b>"LIBERAR CÂMERA GRÁTIS POR 1 HORA"</b> e entra! 🔥</div>
    </div>
  </div>

  <!-- STEP 1 -->
  <div id="step1">
    <button class="btn-ad" id="btnAd" onclick="startAd()">
      📺 ASSISTIR COMERCIAL E LIBERAR ACESSO 🔥
    </button>
    <div class="free-badge">✅ 100% GRÁTIS • Só assiste 1 anúncio rapidinho</div>
  </div>

  <!-- STEP 2 -->
  <div id="step2">
    <div class="ad-window-hint">
      <p>📺 <b>O comercial abriu numa nova aba/janela.</b><br><br>
      Assiste até o fim e <b>não feche</b> — depois volta aqui que o botão de acesso vai aparecer! 🔥</p>
    </div>
    <div class="spinner-wrap">
      <div class="spinner"></div>
      <div class="spin-label">Aguardando você assistir o anúncio...</div>
    </div>
  </div>

  <!-- STEP 3 -->
  <div id="step3">
    <div class="unlocked-title">🔓 ACESSO LIBERADO!</div>
    <div class="unlocked-sub">Câmera desbloqueada por <b>1 hora grátis</b> 🔥😈</div>
    <a href="${STRIPCHAT_URL}" class="btn-enter" id="btnEnter">
      💦 LIBERAR CÂMERA GRÁTIS POR 1 HORA 🔥
    </a>
    <div class="countdown">Entrando automaticamente em <b id="ct">5</b>s...</div>
  </div>

  <!-- SDK Monetag -->
  <script src="https://libtl.com/sdk.js" data-zone="11227141" data-sdk="show_11227141"></script>

  <script>
    var destination = '${STRIPCHAT_URL}';
    var countdownTimer = null;

    /* ── contador falso de viewers ── */
    var viewers = 247;
    setInterval(function(){
      viewers += Math.floor(Math.random()*5) - 2;
      if(viewers < 180) viewers = 180;
      if(viewers > 350) viewers = 350;
      var el = document.getElementById('viewers');
      if(el) el.textContent = viewers;
    }, 4000);

    function show(id) {
      ['step1','step2','step3'].forEach(function(s){
        document.getElementById(s).style.display = 'none';
      });
      document.getElementById(id).style.display = 'flex';
    }

    function startCountdown() {
      var n = 5;
      var el = document.getElementById('ct');
      countdownTimer = setInterval(function(){
        n--;
        if(el) el.textContent = n;
        if(n <= 0){
          clearInterval(countdownTimer);
          window.location.href = destination;
        }
      }, 1000);
    }

    function unlockAccess() {
      show('step3');
      startCountdown();
    }

    function startAd() {
      var btn = document.getElementById('btnAd');
      btn.disabled = true;

      if (typeof show_11227141 !== 'function') {
        /* SDK bloqueado (ad blocker) — libera mesmo assim */
        show('step2');
        setTimeout(unlockAccess, 2500);
        return;
      }

      show('step2');

      show_11227141('pop')
        .then(function(){ unlockAccess(); })
        .catch(function(e){
          console.warn('Monetag:', e);
          /* Erro ou popup bloqueado — libera após 2s */
          setTimeout(unlockAccess, 2000);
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
  res.setHeader("Cache-Control", "no-store");
  res.send(buildPage(girlName));
});

export default router;
