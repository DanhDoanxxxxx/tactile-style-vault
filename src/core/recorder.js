// ============================================================================
// CORE ENGINE — Zero-Dependency Canvas Clip Recorder (60fps WebM + GIF89a LZW)
// 100% offline, CSP script-src 'self' compliant, works on WebGL2/WebGPU/2D!
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Recorder = (() => {
  let busy = false;

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // Record smooth 60fps WebM video directly from live GPU/2D canvas
  function recordWebM(canvas, opts = {}) {
    return new Promise((resolve, reject) => {
      if (busy) return reject(new Error('Đang quay clip, vui lòng chờ hoàn tất.'));
      if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        return reject(new Error('Trình duyệt không hỗ trợ MediaRecorder WebM — hãy dùng nút Xuất GIF.'));
      }
      const durationMs = opts.durationMs || 3000;
      const fps = opts.fps || 60;
      const filename = opts.filename || 'tactile-shader-clip.webm';
      const mimeTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const mime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      busy = true;
      const chunks = [];
      let stream;
      let rec;
      try {
        stream = canvas.captureStream(fps);
        rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4500000 } : undefined);
      } catch (err) {
        busy = false;
        return reject(err);
      }

      const start = performance.now();
      const timer = setInterval(() => {
        const left = Math.max(0, (durationMs - (performance.now() - start)) / 1000);
        opts.onProgress?.(left);
      }, 100);

      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      rec.onerror = (e) => {
        clearInterval(timer);
        busy = false;
        reject(e.error || new Error('Lỗi ghi hình WebM'));
      };
      rec.onstop = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        busy = false;
        const blob = new Blob(chunks, { type: mime || 'video/webm' });
        triggerDownload(blob, filename);
        resolve({ filename, bytes: blob.size });
      };

      rec.start(250);
      setTimeout(() => {
        if (rec.state === 'recording') rec.stop();
      }, durationMs);
    });
  }

  // ---- Minimal Standards-Compliant GIF89a Encoder (256-Color 6x6x6 + Gray LUT + LZW) ----
  function buildGlobalPalette() {
    const pal = new Uint8Array(256 * 3);
    let p = 0;
    // 0..215: 6x6x6 RGB cube
    for (let r = 0; r < 6; r++) {
      for (let g = 0; g < 6; g++) {
        for (let b = 0; b < 6; b++) {
          pal[p++] = Math.round(r * 51);
          pal[p++] = Math.round(g * 51);
          pal[p++] = Math.round(b * 51);
        }
      }
    }
    // 216..255: 40 smooth grayscale steps (great for E-Ink, X-Ray, Intaglio, Sumi-e!)
    for (let i = 0; i < 40; i++) {
      const v = Math.round((i / 39) * 255);
      pal[p++] = v;
      pal[p++] = v;
      pal[p++] = v;
    }
    return pal;
  }

  function quantizeFrame(rgba, w, h) {
    const out = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < out.length; i++, j += 4) {
      const r = rgba[j], g = rgba[j + 1], b = rgba[j + 2];
      // Use dedicated 40-step grayscale ramp when pixel is nearly achromatic
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      if (maxC - minC < 14) {
        const lum = (r * 77 + g * 150 + b * 29) >> 8;
        out[i] = 216 + Math.min(39, Math.round((lum * 39) / 255));
      } else {
        const ri = Math.round((r * 5) / 255);
        const gi = Math.round((g * 5) / 255);
        const bi = Math.round((b * 5) / 255);
        out[i] = ri * 36 + gi * 6 + bi;
      }
    }
    return out;
  }

  function lzwEncode(indices, minCodeSize) {
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = eoiCode + 1;
    let dict = new Map();

    const bytes = [];
    let bitBuf = 0;
    let bitCount = 0;

    const emit = (code) => {
      bitBuf |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        bytes.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCount -= 8;
      }
    };

    const resetDict = () => {
      dict.clear();
      codeSize = minCodeSize + 1;
      nextCode = eoiCode + 1;
    };

    emit(clearCode);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const hit = dict.get(key);
      if (hit !== undefined) {
        prefix = hit;
      } else {
        emit(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) codeSize += 1;
        } else {
          emit(clearCode);
          resetDict();
        }
        prefix = k;
      }
    }
    emit(prefix);
    emit(eoiCode);
    if (bitCount > 0) bytes.push(bitBuf & 0xff);
    return bytes;
  }

  function encodeGif89a(frames, w, h, delayCs) {
    const out = [];
    const pushStr = (s) => { for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); };
    const pushU16 = (v) => { out.push(v & 0xff, (v >> 8) & 0xff); };

    // Header + Logical Screen Descriptor (Global Color Table = 256 colors)
    pushStr('GIF89a');
    pushU16(w);
    pushU16(h);
    out.push(0xf7, 0x00, 0x00);

    // Global Color Table (768 bytes)
    const pal = buildGlobalPalette();
    for (let i = 0; i < pal.length; i++) out.push(pal[i]);

    // NETSCAPE2.0 Infinite Loop Application Extension
    out.push(0x21, 0xff, 0x0b);
    pushStr('NETSCAPE2.0');
    out.push(0x03, 0x01, 0x00, 0x00, 0x00);

    const minCodeSize = 8;
    for (let f = 0; f < frames.length; f++) {
      // Graphic Control Extension
      out.push(0x21, 0xf9, 0x04, 0x04);
      pushU16(delayCs);
      out.push(0x00, 0x00);

      // Image Descriptor
      out.push(0x2c);
      pushU16(0);
      pushU16(0);
      pushU16(w);
      pushU16(h);
      out.push(0x00);

      // LZW Compressed Image Data Sub-blocks
      out.push(minCodeSize);
      const lzw = lzwEncode(frames[f], minCodeSize);
      for (let pos = 0; pos < lzw.length; pos += 255) {
        const len = Math.min(255, lzw.length - pos);
        out.push(len);
        for (let k = 0; k < len; k++) out.push(lzw[pos + k]);
      }
      out.push(0x00);
    }

    out.push(0x3b); // Trailer
    return new Blob([new Uint8Array(out)], { type: 'image/gif' });
  }

  function recordGif(canvas, opts = {}) {
    return new Promise((resolve, reject) => {
      if (busy) return reject(new Error('Đang quay clip, vui lòng chờ hoàn tất.'));
      if (!canvas) return reject(new Error('Không tìm thấy canvas để xuất GIF.'));
      busy = true;

      const fps = opts.fps || 12;
      const totalFrames = opts.frames || 28; // ~2.3 seconds looping shader clip
      const outW = opts.width || 320;
      const outH = Math.max(80, Math.round((outW * canvas.height) / Math.max(1, canvas.width)));
      const filename = opts.filename || 'tactile-shader.gif';

      const off = document.createElement('canvas');
      off.width = outW;
      off.height = outH;
      const octx = off.getContext('2d', { willReadFrequently: true });
      const frames = [];
      let captured = 0;
      const intervalMs = Math.round(1000 / fps);

      const timer = setInterval(() => {
        try {
          octx.drawImage(canvas, 0, 0, outW, outH);
          const img = octx.getImageData(0, 0, outW, outH).data;
          frames.push(quantizeFrame(img, outW, outH));
          captured += 1;
          opts.onProgress?.(captured, totalFrames);
          if (captured >= totalFrames) {
            clearInterval(timer);
            const blob = encodeGif89a(frames, outW, outH, Math.round(100 / fps));
            triggerDownload(blob, filename);
            busy = false;
            resolve({ filename, bytes: blob.size, frames: totalFrames });
          }
        } catch (err) {
          clearInterval(timer);
          busy = false;
          reject(err);
        }
      }, intervalMs);
    });
  }

  return {
    recordWebM,
    recordGif,
    isBusy: () => busy
  };
})();
