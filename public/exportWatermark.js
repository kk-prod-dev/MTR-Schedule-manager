// Fixed Discord invite, encoded offline as a QR Code (error correction M).
// Only dark modules are painted. Four clear modules around it belong to the artwork.
const ExportWatermark = (() => {
  const caption = "Made with MTR Schedule Manager";
  const modules = [
    "11111110011100100000001111111",
    "10000010000010010111001000001",
    "10111010111101011111001011101",
    "10111010000101001011101011101",
    "10111010101101100010001011101",
    "10000010110110000101001000001",
    "11111110101010101010101111111",
    "00000000011110000110000000000",
    "01001010101111101000110110100",
    "01010001101000100000010110111",
    "10101111001110100000110001101",
    "10111000000011101110010100011",
    "00000111100101010100100101001",
    "10110000001100111010001010101",
    "11111011111111111010010010001",
    "01001000110010101110101101000",
    "01111010010001101011010110010",
    "11011100001000000110011110001",
    "00100011101100110010100101101",
    "00110001010011111111100111001",
    "11000110010011100101111110111",
    "00000000110000110001100010101",
    "11111110010110011101101010001",
    "10000010000001110101100011010",
    "10111010100101000011111110011",
    "10111010000101101010000101110",
    "10111010001000001001110001111",
    "10000010110111000101010101011",
    "11111110011100110100110010010"
  ];
  const width = 228, height = 74;
  const linear = (v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  function ink(rgb) {
    const light = rgb.map((v) => linear(v / 255));
    const lum = light[0] * 0.2126 + light[1] * 0.7152 + light[2] * 0.0722;
    const darken = (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05);
    const target = darken ? (lum + 0.05) / 4.5 - 0.05 : (lum + 0.05) * 4.5 - 0.05;
    const blend = darken ? 1 - target / lum : (target - lum) / (1 - lum);
    const rgbOut = light.map((v) => {
      const c = v * (1 - blend) + (darken ? 0 : blend);
      return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
    });
    return `rgb(${rgbOut.join(",")})`;
  }

  function eachModule(draw) {
    modules.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") draw(width - height + 8 + x * 2, 8 + y * 2);
      }
    });
  }

  function addSvg(svg, right, bottom, bg) {
    const sample = document.createElement("canvas").getContext("2d");
    sample.fillStyle = "#fff";
    sample.fillRect(0, 0, 1, 1);
    sample.fillStyle = bg;
    sample.fillRect(0, 0, 1, 1);
    const rgb = Array.from(sample.getImageData(0, 0, 1, 1).data).slice(0, 3);
    const ns = svg.namespaceURI;
    const group = document.createElementNS(ns, "g");
    group.setAttribute("transform", `translate(${right - width} ${bottom - height})`);
    group.setAttribute("fill", ink(rgb));
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", width - height);
    text.setAttribute("y", height / 2 + 4);
    text.setAttribute("text-anchor", "end");
    text.setAttribute("font-family", "Arial, sans-serif");
    text.setAttribute("font-size", "10");
    text.textContent = caption;
    group.append(text);
    const path = document.createElementNS(ns, "path");
    let d = "";
    eachModule((x, y) => { d += `M${x} ${y}h2v2h-2z`; });
    path.setAttribute("d", d);
    group.append(path);
    svg.append(group);
  }

  function addCanvas(canvas, exportScale) {
    const ctx = canvas.getContext("2d");
    const scale = Math.min(exportScale, canvas.width / (width + 8), canvas.height / (height + 8));
    const w = Math.ceil(width * scale), h = Math.ceil(height * scale);
    const margin = Math.floor(4 * scale);
    // Prefer a quiet corner, including on imported photographs and coloured boards.
    let best;
    for (const y of [canvas.height - h - margin, margin]) {
      for (const x of [canvas.width - w - margin, margin]) {
        const pixels = ctx.getImageData(x, y, w, h).data;
        const sums = [0, 0, 0], squares = [0, 0, 0];
        let count = 0;
        for (let i = 0; i < pixels.length; i += 4 * Math.max(1, Math.floor(w * h / 4096))) {
          count++;
          const alpha = pixels[i + 3] / 255;
          for (let ch = 0; ch < 3; ch++) {
            const v = pixels[i + ch] * alpha + 255 * (1 - alpha);
            sums[ch] += v;
            squares[ch] += v * v;
          }
        }
        const rgb = sums.map((sum) => sum / count);
        const variance = squares.reduce((a, sq, ch) => a + sq / count - rgb[ch] ** 2, 0);
        if (!best || variance < best.variance) best = { x, y, rgb, variance };
      }
    }
    ctx.save();
    ctx.translate(best.x, best.y);
    ctx.scale(scale, scale);
    ctx.fillStyle = ink(best.rgb);
    ctx.font = "10px Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(caption, width - height, height / 2 + 4);
    eachModule((x, y) => ctx.fillRect(x, y, 2, 2));
    ctx.restore();
  }

  return { width, height, addSvg, addCanvas };
})();
