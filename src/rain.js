// Matrix Kana. Rain timing inspired by Colorful Matrix (1103493745) and the
// Matrix OLED Burn-in Safe preset (3732324377). No audio, network or overlay.
(() => {
  const { defaults, sets } = matrixPreset;
  const p = { ...defaults };
  const screen = document.getElementById('rain');
  const ctx = screen.getContext('2d', { alpha: false });
  // Only permanent ink is faded. Bright tips, light spill and grain never
  // feed back into the trails, so they can be switched off independently.
  const body = document.createElement('canvas');
  const ink = body.getContext('2d', { alpha: false });
  const glow = document.createElement('canvas');
  const light = glow.getContext('2d', { alpha: false });
  let glowFilter, glowOpacity;
  const grainSize = 128;
  let noise;
  const atlas = document.createElement('canvas');
  const sheet = atlas.getContext('2d', { alpha: false });
  const size = 16; // tiles per atlas row
  let w, h, count, rows, columns, phase = 0, resetChance, tick, born;
  let timer, resizing, paused = false;
  const hues = Array.from({length:360}, (_, i) => 'hsl(' + i + ',100%,50%)');
  let highlights;
  const tips = [];
  // Every event belongs to the character that originally occupied that cell.
  // Future visits by a stream invalidate stale changes and erasures.
  const events = Array.from({length:128}, () => []);
  const chance = percent => Math.random() * 100 < percent;
  const randomInt = limit => Math.floor(Math.random() * limit);

  function makeAtlas() {
    h = p.e2fontSize;
    w = Math.max(1, Math.round(h * p.ColumnWidth / 100));
    const text = sets[p.SymbolPreset];
    count = text.length;
    atlas.width = w * size;
    atlas.height = h * Math.ceil(count / size);
    // At small sizes, rasterize once at 4x and average the strokes into the
    // native-size atlas. No supersampling work is done in the animation loop.
    const zoom = h < 10 ? 4 : 1;
    const pen = zoom === 1 ? sheet : document.createElement('canvas').getContext('2d',{alpha:false,willReadFrequently:true});
    if (zoom > 1) {
      pen.canvas.width = atlas.width * zoom;
      pen.canvas.height = atlas.height * zoom;
      pen.scale(zoom,zoom);
    }
    pen.fillStyle = '#fff';
    // Measure at a larger size to avoid losing fine strokes to integer font hinting.
    const em = Math.max(40, h * 4);
    pen.font = '500 ' + em + 'px "Noto Sans JP", "Yu Gothic", "MS Gothic", monospace';
    const padding = zoom === 1 ? 1 : 0.5;
    for (let i = 0; i < count; i++) {
      const m = pen.measureText(text[i]);
      const a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent;
      const l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
      const scale = Math.min(h/em, (w-padding) / Math.max(1,l+r), (h-padding) / Math.max(1,a+d));
      pen.save();
      pen.translate((i % size + 0.5) * w, (Math.floor(i / size) + 0.5) * h);
      pen.scale(p.MirrorSymbolsbool ? -scale : scale, scale);
      pen.fillText(text[i], (l-r)/2, (a-d)/2);
      pen.restore();
    }
    if (zoom > 1) {
      // Some WebView2 samplers skip thin strokes. Average each block explicitly,
      // with a small brightness lift to preserve fine ink on a black background.
      const {width,height} = atlas;
      const src = pen.getImageData(0,0,pen.canvas.width,pen.canvas.height).data;
      const dst = sheet.createImageData(width,height);
      for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
        let sum = 0;
        for (let j=0; j<zoom; j++) {
          const offset = ((y*zoom+j)*pen.canvas.width+x*zoom)*4;
          for (let k=0; k<zoom; k++) sum += src[offset+k*4];
        }
        const i = (y*width+x)*4;
        const coverage = sum / (255*zoom*zoom);
        dst.data[i] = dst.data[i+1] = dst.data[i+2] = 255 * coverage ** 0.8;
        dst.data[i+3] = 255;
      }
      sheet.putImageData(dst,0,0);
    }
  }

  function resize() {
    body.width = screen.width = Math.max(1, innerWidth);
    body.height = screen.height = Math.max(1, innerHeight);
    rows = Math.ceil(screen.height / h);
    tick = 0;
    for (const list of events) list.length = 0;
    columns = Array.from({length: Math.ceil(screen.width / w)}, (_, i) =>
      newStream(i, randomInt(rows)));
    born = new Uint32Array(columns.length * rows);
    setupGlow();
  }

  function newStream(col, row) {
    return {
      row, hold:0,
      pair: col % 2 === 0 && p.twins && chance(p.twinRate),
      eraseAfter: p.erasers && chance(p.eraseRate)
        ? Math.max(2, Math.round(p.f1taillength * (0.55 + Math.random() * 0.85))) : 0,
    };
  }

  function paint(target, x, y, glyph, color, strength=1) {
    target.drawImage(atlas, glyph % size * w, Math.floor(glyph / size) * h, w,h, x,y,w,h);
    target.globalCompositeOperation = 'multiply';
    target.fillStyle = color;
    target.fillRect(x,y,w,h);
    target.globalCompositeOperation = 'source-over';
    if (strength < 1) {
      target.fillStyle = '#000';
      target.globalAlpha = 1 - strength;
      target.fillRect(x,y,w,h);
      target.globalAlpha = 1;
    }
  }

  function schedule(item, delay) {
    events[(tick + delay) % events.length].push(item);
  }

  function animateTrail() {
    const list = events[tick % events.length];
    for (const e of list) {
      if (born[e.id] !== e.start) continue;
      if (e.kind === 'erase') {
        if (p.erasers) {
          ink.clearRect(e.x,e.y,w,h);
          born[e.id] = 0;
        }
        continue;
      }
      if (e.kind === 'fill' ? !p.refill : !p.mutate) continue;
      const strength = (1 - 1/p.f1taillength) ** (tick - e.start);
      if (strength < 0.06) continue;
      e.glyph = (e.glyph + 1 + randomInt(count-1)) % count;
      paint(ink, e.x,e.y, e.glyph, hues[e.hue], strength);
      if (p.mutate) {
        e.kind = 'change';
        schedule(e, p.changeSteps);
      }
    }
    list.length = 0;
  }

  function write(col, stream, gap, shift) {
    const row = stream.row;
    const x = col*w, y = row*h;
    const id = row*columns.length + col;
    born[id] = tick;
    const position = p.GradientDirection === 'vertical' ? y / screen.height : col / columns.length;
    const hue = Math.floor((position - shift) * 360 + 707) % 360;
    if (gap) {
      ink.clearRect(x,y,w,h);
      if (!p.refill || !chance(p.refillRate)) return;
      schedule({kind:'fill', x,y,id, hue, glyph:-1, start:tick}, 2 + randomInt(7));
    } else {
      const glyph = randomInt(count);
      paint(ink, x,y, glyph, hues[hue]);
      if (p.leaders) tips.push({x,y,glyph,hue});
      if (p.mutate) {
        schedule({kind:'change', x,y,id,hue,glyph,start:tick}, 1 + randomInt(p.changeSteps));
      }
    }
    if (p.erasers && stream.eraseAfter) {
      schedule({kind:'erase', x,y,id,start:tick}, stream.eraseAfter);
    }
  }

  function advance(shift) {
    for (let col = 0; col < columns.length; col++) {
      const stream = columns[col];
      const paired = p.twins && stream.pair && col+1 < columns.length;
      if (stream.row < rows) {
        // Partners share steps and most gaps, but write their own characters.
        const gap = !stream.hold && chance(p.gaps);
        write(col, stream, gap, shift);
        if (paired) write(col+1, stream, chance(80) ? gap : chance(p.gaps), shift);
        if (stream.hold) stream.hold--;
        else if (p.stammer && !gap && Math.random()*1000 < p.stallRate) {
          stream.hold = 1 + randomInt(3);
        } else stream.row++;
      }
      if (stream.row >= rows && Math.random() < resetChance) {
        columns[col] = newStream(col,0);
        if (paired) columns[col+1] = newStream(col+1,0);
      }
      if (paired) col++;
    }
  }

  function setupGlow() {
    // Keep at least two samples per small glyph, and keep the blur radius in
    // screen pixels even when the size of the reduced buffer changes.
    const radius = p.glowRadius;
    const scale = Math.min(8, Math.max(2, Math.floor(h/2)), Math.max(2, radius));
    const enabled = p.bloom && p.glowPower > 0;
    glow.width = enabled ? Math.ceil(screen.width / scale) : 1;
    glow.height = enabled ? Math.ceil(screen.height / scale) : 1;
    light.imageSmoothingQuality = 'medium';
    // Thin strokes spread over more pixels than thick ones. Compensate before
    // compositing, with a limit to keep individual characters distinguishable.
    const compensation = Math.min(2.5, Math.max(1, (12 / Math.min(w,h)) ** 0.7));
    const spread = Math.max(0.65, Math.min(2.2, (radius / 5) ** 0.55));
    const power = p.glowPower / 100;
    glowOpacity = enabled ? Math.min(1,power) : 0;
    const gain = 4 * compensation * spread * Math.max(1,power);
    // Reject the dim residue of old trails before blurring the new light.
    glowFilter = 'contrast(107%) blur(' + radius/scale + 'px) brightness(' + gain + ')';
  }

  function noisePattern() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = grainSize;
    const g = tile.getContext('2d');
    const pixels = g.createImageData(grainSize,grainSize);
    for (let i=0; i<pixels.data.length; i+=4) {
      pixels.data.fill(randomInt(256),i,i+3);
      pixels.data[i+3] = 255;
    }
    g.putImageData(pixels,0,0);
    return ctx.createPattern(tile,'repeat');
  }

  function present() {
    ctx.drawImage(body,0,0);
    for (const t of tips) paint(ctx,t.x,t.y,t.glyph,highlights[t.hue]);
    if (glowOpacity > 0) {
      // Blur a reduced image once, instead of running shadowBlur on each glyph.
      light.drawImage(screen,0,0,glow.width,glow.height);
      light.filter = glowFilter;
      light.globalCompositeOperation = 'copy';
      light.drawImage(glow,0,0);
      light.globalCompositeOperation = 'source-over';
      light.filter = 'none';
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = glowOpacity;
      ctx.drawImage(glow,0,0,screen.width,screen.height);
    }
    if (p.grain) {
      // Multiplicative grain leaves unused black pixels black.
      noise ??= noisePattern();
      const x = randomInt(grainSize), y = randomInt(grainSize);
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = p.grainPower/100;
      ctx.fillStyle = noise;
      ctx.translate(-x,-y);
      ctx.fillRect(x,y,screen.width,screen.height);
      ctx.resetTransform();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function draw() {
    tick++;
    tips.length = 0;
    ink.fillStyle = 'rgba(0,0,0,' + 1 / p.f1taillength + ')';
    ink.fillRect(0,0,body.width,body.height);
    if (p.e5Colorwavebool) {
      phase = (1 + phase + 0.000178 * p.ColorWaveSpeed * (p.ColorWaveReversebool ? -1 : 1)) % 1;
    }
    animateTrail();
    advance(p.e5Colorwavebool ? phase : 0);
    present();
  }

  function timing() {
    if (timer !== undefined) clearInterval(timer);
    timer = paused ? undefined : setInterval(draw, 100 - p.f2speed);
  }

  function colors() {
    // Approximate WE's neutral midpoint with CSS. Frame-Rust owns the root filter.
    screen.style.filter = p.wec_e
      ? 'contrast(' + p.wec_con*2 + '%) brightness(' + p.wec_brs*2 +
        '%) saturate(' + p.wec_sa*2 + '%) hue-rotate(' + (p.wec_hue-50)*3.6 + 'deg)'
      : 'none';
  }

  function update(changes) {
    const dirty = new Set();
    for (const [k, item] of Object.entries(changes)) {
      if (!Object.hasOwn(defaults,k) || item?.value == null) continue;
      let value = item.value;
      if (typeof defaults[k] === 'boolean') {
        value = value === true || value === 1 || value === 'true' || value === '1';
      } else if (typeof defaults[k] === 'number') {
        value = Number(value);
        if (!Number.isFinite(value)) continue;
        const [min,max] = matrixPreset.ranges[k];
        value = Math.max(min, Math.min(max, Math.round(value)));
      }
      if (k === 'SymbolPreset' && !Object.hasOwn(sets,value)) continue;
      if (p[k] !== value) {
        p[k] = value;
        dirty.add(k);
      }
    }
    const changed = (...keys) => keys.some(k => dirty.has(k));
    const rebuild = changed('e2fontSize','ColumnWidth','MirrorSymbolsbool','SymbolPreset');
    if (rebuild) makeAtlas();
    if (rebuild || changed('twins','twinRate','erasers','eraseRate')) resize();
    else if (changed('bloom','glowRadius','glowPower')) setupGlow();
    if (changed('stammer') && !p.stammer) for (const stream of columns) stream.hold = 0;
    if (!highlights || changed('leaderLight')) {
      highlights = hues.map((_,i) => 'hsl(' + i + ',100%,' + (50+p.leaderLight/2) + '%)');
    }
    if (changed('f2speed')) timing();
    if (changed('wec_e','wec_brs','wec_con','wec_sa','wec_hue')) colors();
    resetChance = Math.min(1, 0.025 * 2 ** ((p.Density - 50) / 12.5));
  }

  makeAtlas();
  resize();
  update({});
  colors();
  timing();
  window.wallpaperPropertyListener = {
    applyUserProperties: update,
    setPaused(value) {
      if (paused !== value) {
        paused = value;
        timing();
      }
    },
  };
  window.addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(resize, 150);
  });
})();
