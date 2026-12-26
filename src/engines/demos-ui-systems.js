// ============================================================================
// TACTILE STYLE VAULT — Modern Web UI Architecture Systems (#55 - #56)
// #55 Bento Grid SaaS AI (12-Col [7+5] / [4+3+5], OKLCH, Squircle, 60fps Spotlight)
// #56 Neo-Brutalism (Pop-Art Print, 3px Ink Border, Hard 0-Blur Offset Shadow)
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.UiSystems = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  function getStageMarkup(id) {
    if (id === 'bento-grid') {
      return `
        <div id="bento-stage" class="bento-stage bento-dark relative h-60 overflow-hidden p-2.5 flex flex-col gap-1.5 select-none">
          <!-- Compact Top Bar: OKLCH Dark/Light Switch + Interactive ⌘K Router -->
          <div class="flex items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-1.5">
              <span class="bento-dot-live"></span>
              <span class="font-mono text-[10px] font-semibold tracking-wide opacity-80">BENTO 12-COL · OKLCH · SQUIRCLE</span>
            </div>
            <div class="flex items-center gap-1">
              <button id="bento-cmd-btn" type="button" class="bento-ctrl-btn font-mono text-[10px]">⌘K Route</button>
              <button id="bento-mode-btn" type="button" class="bento-ctrl-btn font-mono text-[10px]">Light</button>
            </div>
          </div>

          <!-- Closed 12-Column Asymmetric Bento Grid: Row 1 [7+5], Row 2 [4+3+5] (DOM === Visual order) -->
          <div id="bento-grid-host" class="bento-grid flex-1 min-h-0">
            <!-- 1. Anchor [col-span-7]: Live AI Agent Trace -->
            <div class="bento-cell bento-span-7" data-bento-cell="trace">
              <div class="flex items-center justify-between gap-1">
                <span class="bento-kicker">AGENT TRACE</span>
                <span id="bento-trace-ms" class="font-mono text-[10px] bento-accent-txt">38ms</span>
              </div>
              <div class="bento-trace-steps mt-1">
                <button type="button" data-trace-step="0" class="bento-step is-on"><span class="bento-step-idx">01</span>Plan</button>
                <span class="bento-arrow">→</span>
                <button type="button" data-trace-step="1" class="bento-step"><span class="bento-step-idx">02</span>RAG</button>
                <span class="bento-arrow">→</span>
                <button type="button" data-trace-step="2" class="bento-step"><span class="bento-step-idx">03</span>Verify</button>
              </div>
              <div id="bento-trace-log" class="bento-inner-chip font-mono text-[9.5px] mt-auto truncate">
                plan.decompose() · 128 tok · cache HIT
              </div>
            </div>

            <!-- 2. Satellite [col-span-5]: Smart Model Router -->
            <div class="bento-cell bento-span-5" data-bento-cell="router">
              <div class="flex items-center justify-between gap-1">
                <span class="bento-kicker">ROUTER</span>
                <span id="bento-model-tag" class="font-mono text-[9.5px] opacity-75">Flash-2.5</span>
              </div>
              <div class="flex items-center gap-1 mt-1">
                <button type="button" data-bento-tier="fast" class="bento-tier-btn is-on">Fast</button>
                <button type="button" data-bento-tier="bal" class="bento-tier-btn">Bal</button>
                <button type="button" data-bento-tier="deep" class="bento-tier-btn">Deep</button>
              </div>
              <div class="bento-bar-track mt-auto">
                <div id="bento-bar-fill" class="bento-bar-fill" style="width: 34%;"></div>
              </div>
            </div>

            <!-- 3. KPI [col-span-4]: P99 Latency + Sparkline -->
            <div class="bento-cell bento-span-4" data-bento-cell="kpi">
              <span class="bento-kicker">P99 LATENCY</span>
              <div class="flex items-end justify-between gap-1 mt-auto">
                <span id="bento-kpi-val" class="font-mono text-[15px] font-bold leading-none">38<span class="text-[10px] opacity-65">ms</span></span>
                <svg viewBox="0 0 56 20" class="w-12 h-5 shrink-0" aria-hidden="true">
                  <polyline id="bento-spark" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" points="2,15 11,13 20,14 29,9 38,10 47,6 54,5" class="bento-accent-txt" />
                </svg>
              </div>
            </div>

            <!-- 4. Security [col-span-3]: Zero-Trust PII Mask -->
            <div class="bento-cell bento-span-3" data-bento-cell="pii">
              <span class="bento-kicker">PII</span>
              <button id="bento-pii-btn" type="button" class="bento-inner-chip font-mono text-[9px] mt-auto text-left cursor-pointer truncate" title="Bấm để bật/tắt che giấu PII">
                [REDACTED]
              </button>
            </div>

            <!-- 5. SDK [col-span-5]: Live Edge SDK Snippet -->
            <div class="bento-cell bento-span-5" data-bento-cell="sdk">
              <div class="flex items-center justify-between gap-1">
                <span class="bento-kicker">EDGE SDK</span>
                <span class="font-mono text-[9px] opacity-60">TS v5</span>
              </div>
              <div id="bento-sdk-code" class="bento-inner-chip font-mono text-[9.5px] mt-auto truncate">
                ai.route({ tier: 'fast' })
              </div>
            </div>
          </div>
        </div>`;
    }

    if (id === 'neobrutalism') {
      return `
        <div id="neobrut-stage" class="neobrut-stage relative h-60 overflow-hidden p-3 flex flex-col justify-between select-none" data-nb-radius="6">
          <!-- Top Utility Bar: Corner Radius Toggle (0px vs 8px) + Paper Color Swatches -->
          <div class="flex items-center justify-between gap-2 relative z-10">
            <div class="flex items-center gap-1.5">
              <button id="nb-sticker-btn" type="button" class="nb-sticker font-mono text-[10px] font-bold">NEW 2026!</button>
              <button id="nb-radius-btn" type="button" class="nb-chip font-mono text-[10px] font-bold">R: 6px</button>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" data-nb-bg="#FFFDF5" class="nb-swatch" style="background:#FFFDF5" title="Giấy kem #FFFDF5"></button>
              <button type="button" data-nb-bg="#FFD23F" class="nb-swatch" style="background:#FFD23F" title="Vàng Pop #FFD23F"></button>
              <button type="button" data-nb-bg="#B8F2E6" class="nb-swatch" style="background:#B8F2E6" title="Bạc hà #B8F2E6"></button>
              <button type="button" data-nb-bg="#D8D2FF" class="nb-swatch" style="background:#D8D2FF" title="Tím phấn #D8D2FF"></button>
            </div>
          </div>

          <!-- Hard-Bordered Pop-Art Neo-Brutal Card + Mechanical CTA -->
          <div class="grid grid-cols-12 gap-2.5 items-stretch relative z-10 mt-1.5 flex-1 min-h-0">
            <!-- Left Feature Slab -->
            <div class="col-span-7 nb-box bg-[#FFD23F] p-2.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-1">
                <span class="font-mono text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#0B0B0B] text-[#FFFDF5]">GUMROAD / POP</span>
                <span class="font-mono text-[10px] font-bold text-[#0B0B0B]">BLUR: 0px</span>
              </div>
              <div>
                <div class="text-[15px] font-extrabold leading-tight tracking-tight text-[#0B0B0B]">KHÔNG MỜ. KHÔNG BÓNG DỊU.</div>
                <div class="text-[10.5px] font-semibold text-[#0B0B0B]/80 mt-0.5">Viền 3px · Bóng cứng 4px 4px 0 #000</div>
              </div>
              <button id="nb-cta-btn" type="button" class="nb-cta w-full py-1.5 px-2.5 text-[11px] font-extrabold tracking-tight text-[#0B0B0B]">
                BẤM THỬ ĐỘ LÚN (<span id="nb-clicks">0</span>)
              </button>
            </div>

            <!-- Right Counter & Checklist Slab -->
            <div class="col-span-5 nb-box bg-[#74B9FF] p-2.5 flex flex-col justify-between">
              <div class="font-mono text-[9.5px] font-bold uppercase text-[#0B0B0B]">SPEC CHECK</div>
              <div class="space-y-1 text-[10.5px] font-bold text-[#0B0B0B]">
                <div class="nb-pill bg-[#FFFDF5]">■ 3px #0B0B0B</div>
                <div class="nb-pill bg-[#FFFDF5]">■ Offset 4px</div>
                <div class="nb-pill bg-[#FF6B6B] text-[#0B0B0B]">■ High Contrast</div>
              </div>
              <div id="nb-status" class="font-mono text-[9.5px] font-bold text-[#0B0B0B] truncate">READY // CLICK CTA</div>
            </div>
          </div>

          <!-- Crisp Hard-Edge Confetti Layer -->
          <div id="nb-burst-layer" class="absolute inset-0 pointer-events-none overflow-hidden z-20"></div>
        </div>`;
    }

    return '';
  }

  function mountAll() {
    // --- #55 BENTO GRID SAAS AI ---
    const bentoStage = document.getElementById('bento-stage');
    if (bentoStage && !bentoStage.dataset.bound) {
      bentoStage.dataset.bound = '1';
      const gridHost = document.getElementById('bento-grid-host');
      const modeBtn = document.getElementById('bento-mode-btn');
      const cmdBtn = document.getElementById('bento-cmd-btn');
      const piiBtn = document.getElementById('bento-pii-btn');
      const traceMs = document.getElementById('bento-trace-ms');
      const traceLog = document.getElementById('bento-trace-log');
      const modelTag = document.getElementById('bento-model-tag');
      const barFill = document.getElementById('bento-bar-fill');
      const kpiVal = document.getElementById('bento-kpi-val');
      const spark = document.getElementById('bento-spark');
      const sdkCode = document.getElementById('bento-sdk-code');

      const TIERS = {
        fast: {
          tag: 'Flash-2.5',
          ms: '38ms',
          kpi: '38',
          bar: '34%',
          spark: '2,15 11,13 20,14 29,9 38,10 47,6 54,5',
          sdk: "ai.route({ tier: 'fast' })",
          steps: [
            'plan.decompose() · 128 tok · cache HIT',
            'rag.hybridSearch(k=4) · 11ms · p99 OK',
            'verify.schema(zod) · 0 errors · PASS'
          ]
        },
        bal: {
          tag: 'Sonnet-4',
          ms: '112ms',
          kpi: '112',
          bar: '64%',
          spark: '2,12 11,11 20,13 29,8 38,9 47,7 54,8',
          sdk: "ai.route({ tier: 'balanced' })",
          steps: [
            'plan.graph(nodes=6) · 340 tok · OK',
            'rag.rerank(bge) · 29ms · 98.4% recall',
            'verify.policy(asvs5) · strict PASS'
          ]
        },
        deep: {
          tag: 'Pro-Think',
          ms: '284ms',
          kpi: '284',
          bar: '92%',
          spark: '2,16 11,12 20,9 29,11 38,6 47,5 54,4',
          sdk: "ai.route({ tier: 'deep', budget: 4k })",
          steps: [
            'plan.cot(depth=4) · 1.2k tok · synth',
            'rag.crossCheck(docs=12) · 64ms · OK',
            'verify.formalProof() · 100% verified'
          ]
        }
      };

      let curTier = 'fast';
      let curStep = 0;
      let piiRedacted = true;

      function syncBento() {
        const cfg = TIERS[curTier];
        if (traceMs) traceMs.textContent = cfg.ms;
        if (modelTag) modelTag.textContent = cfg.tag;
        if (barFill) barFill.style.width = cfg.bar;
        if (kpiVal) kpiVal.innerHTML = `${cfg.kpi}<span class="text-[10px] opacity-65">ms</span>`;
        if (spark) spark.setAttribute('points', cfg.spark);
        if (sdkCode) sdkCode.textContent = cfg.sdk;
        if (traceLog) traceLog.textContent = cfg.steps[curStep % cfg.steps.length];
        bentoStage.querySelectorAll('.bento-tier-btn').forEach((b) => {
          b.classList.toggle('is-on', b.dataset.bentoTier === curTier);
        });
        bentoStage.querySelectorAll('.bento-step').forEach((b) => {
          b.classList.toggle('is-on', Number(b.dataset.traceStep) === curStep);
        });
      }

      // 60fps Zero-Re-render Mouse Spotlight via CSS Variables (--mx, --my)
      if (gridHost && window.matchMedia('(hover: hover)').matches) {
        const cells = Array.from(gridHost.querySelectorAll('.bento-cell'));
        gridHost.addEventListener('pointermove', (e) => {
          for (let i = 0; i < cells.length; i++) {
            const c = cells[i];
            const r = c.getBoundingClientRect();
            c.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
            c.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
          }
        });
        gridHost.addEventListener('pointerleave', () => {
          for (let i = 0; i < cells.length; i++) {
            cells[i].style.setProperty('--mx', '-999px');
            cells[i].style.setProperty('--my', '-999px');
          }
        });
      }

      bentoStage.querySelectorAll('.bento-tier-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          curTier = btn.dataset.bentoTier || 'fast';
          syncBento();
          playSfx('mech');
        });
      });

      bentoStage.querySelectorAll('.bento-step').forEach((btn) => {
        btn.addEventListener('click', () => {
          curStep = Number(btn.dataset.traceStep || 0);
          syncBento();
          playSfx('glass');
        });
      });

      cmdBtn?.addEventListener('click', () => {
        const order = ['fast', 'bal', 'deep'];
        curTier = order[(order.indexOf(curTier) + 1) % order.length];
        curStep = (curStep + 1) % 3;
        syncBento();
        playSfx('mech');
      });

      modeBtn?.addEventListener('click', () => {
        const isDark = bentoStage.classList.toggle('bento-dark');
        bentoStage.classList.toggle('bento-light', !isDark);
        modeBtn.textContent = isDark ? 'Light' : 'Dark';
        playSfx('glass');
      });

      piiBtn?.addEventListener('click', () => {
        piiRedacted = !piiRedacted;
        piiBtn.textContent = piiRedacted ? '[REDACTED]' : 'user@acme.ai';
        piiBtn.classList.toggle('bento-pii-warn', !piiRedacted);
        playSfx('mech');
      });

      syncBento();
    }

    // --- #56 NEO-BRUTALISM (POP-ART PRINT) ---
    const nbStage = document.getElementById('neobrut-stage');
    if (nbStage && !nbStage.dataset.bound) {
      nbStage.dataset.bound = '1';
      const ctaBtn = document.getElementById('nb-cta-btn');
      const clicksEl = document.getElementById('nb-clicks');
      const statusEl = document.getElementById('nb-status');
      const stickerBtn = document.getElementById('nb-sticker-btn');
      const radiusBtn = document.getElementById('nb-radius-btn');
      const burstLayer = document.getElementById('nb-burst-layer');

      let clicks = 0;
      const radii = [6, 0, 10];
      let rIdx = 0;
      const stickerTexts = ['NEW 2026!', 'NO BLUR!', 'RAW INK!', 'POP ART!'];
      let stIdx = 0;

      function spawnBrutalConfetti() {
        if (!burstLayer) return;
        const colors = ['#FFD23F', '#FF6B6B', '#74B9FF', '#0B0B0B', '#FFFDF5'];
        for (let i = 0; i < 8; i++) {
          const sq = document.createElement('span');
          sq.className = 'nb-confetti';
          sq.style.background = colors[i % colors.length];
          sq.style.left = `${22 + Math.random() * 44}%`;
          sq.style.top = `${56 + Math.random() * 14}%`;
          sq.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 110)}px`);
          sq.style.setProperty('--dy', `${Math.round(-35 - Math.random() * 70)}px`);
          sq.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 260)}deg`);
          burstLayer.appendChild(sq);
          setTimeout(() => sq.remove(), 520);
        }
      }

      ctaBtn?.addEventListener('click', () => {
        clicks += 1;
        if (clicksEl) clicksEl.textContent = String(clicks);
        if (statusEl) statusEl.textContent = `PRESS #${clicks} // +3px TRAVEL`;
        spawnBrutalConfetti();
        playSfx('stamp');
      });

      stickerBtn?.addEventListener('click', () => {
        stIdx = (stIdx + 1) % stickerTexts.length;
        stickerBtn.textContent = stickerTexts[stIdx];
        stickerBtn.style.transform = `rotate(${stIdx % 2 === 0 ? -3 : 3}deg) scale(1.06)`;
        setTimeout(() => {
          stickerBtn.style.transform = `rotate(${stIdx % 2 === 0 ? -3 : 2.5}deg)`;
        }, 120);
        playSfx('paper');
      });

      radiusBtn?.addEventListener('click', () => {
        rIdx = (rIdx + 1) % radii.length;
        const r = radii[rIdx];
        nbStage.style.setProperty('--nb-r', `${r}px`);
        radiusBtn.textContent = `R: ${r}px`;
        if (statusEl) statusEl.textContent = r === 0 ? 'STRICT BRUTAL 0px' : `NEO-BRUTAL ${r}px`;
        playSfx('mech');
      });

      nbStage.querySelectorAll('.nb-swatch').forEach((sw) => {
        sw.addEventListener('click', () => {
          const bg = sw.dataset.nbBg || '#FFFDF5';
          nbStage.style.backgroundColor = bg;
          if (statusEl) statusEl.textContent = `BG ${bg}`;
          playSfx('paper');
        });
      });
    }
  }

  return { getStageMarkup, mountAll };
})();
