/**
 * QRCodeMini - Generator QR Code SVG mandiri (tanpa internet / CDN luar)
 * Mendukung URL hingga ~210 karakter (Byte Mode, Error Correction Level L/M)
 */
(function (global) {
  // Tabel kapasitas Byte Mode untuk ECC Level L (index = version 1..10)
  const CAPACITY_L = [0, 17, 32, 53, 78, 106, 134, 154, 192, 230, 271];
  // Jumlah total data codewords untuk ECC Level L (version 1..10)
  const DATA_CODEWORDS_L = [0, 19, 34, 55, 80, 108, 136, 156, 194, 232, 274];
  // Konfigurasi blok Reed-Solomon untuk ECC Level L: [ecPerBlock, numBlocksG1, dataPerBlockG1, numBlocksG2, dataPerBlockG2]
  const EC_BLOCKS_L = [
    null,
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69]
  ];
  // Posisi alignment pattern (version 1..10)
  const ALIGNMENT_POS = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
  ];

  // GF(256) log & exp tables
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = new Uint8Array([1]);
    for (let i = 0; i < degree; i++) {
      const next = new Uint8Array(poly.length + 1);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  function toUtf8Bytes(str) {
    return new TextEncoder().encode(str);
  }

  function encodeData(text) {
    const bytes = toUtf8Bytes(text);
    let ver = 1;
    while (ver <= 10 && bytes.length > CAPACITY_L[ver]) ver++;
    if (ver > 10) throw new Error("URL terlalu panjang untuk QR (maks ~270 karakter).");

    const totalDataCodewords = DATA_CODEWORDS_L[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    // Byte mode indicator = 0100
    pushBits(0b0100, 4);
    // Character count indicator (8 bits for version 1..9, 16 bits for version >= 10)
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Terminator up to 4 zero bits
    const maxBits = totalDataCodewords * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = new Uint8Array(totalDataCodewords);
    let idx = 0;
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes[idx++] = b;
    }
    let padToggle = true;
    while (idx < totalDataCodewords) {
      dataBytes[idx++] = padToggle ? 0xec : 0x11;
      padToggle = !padToggle;
    }

    // Split into blocks & compute EC
    const [ecLen, g1Blocks, g1Len, g2Blocks, g2Len] = EC_BLOCKS_L[ver];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Blocks; i++) {
      const block = dataBytes.slice(offset, offset + g1Len);
      offset += g1Len;
      dataBlocks.push(block);
      ecBlocks.push(rsComputeRemainder(block, ecLen));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const block = dataBytes.slice(offset, offset + g2Len);
      offset += g2Len;
      dataBlocks.push(block);
      ecBlocks.push(rsComputeRemainder(block, ecLen));
    }

    // Interleave data codewords + EC codewords
    const finalBytes = [];
    const maxDataLen = Math.max(g1Len, g2Len);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        finalBytes.push(ecBlocks[b][i]);
      }
    }

    return { ver, finalBytes };
  }

  function buildMatrix(ver, finalBytes) {
    const size = ver * 4 + 17;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    function setFuncModule(r, c, dark) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      modules[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }

    function drawFinder(r, c) {
      for (let dy = -1; dy <= 7; dy++) {
        for (let dx = -1; dx <= 7; dx++) {
          const rr = r + dy, cc = c + dx;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const dist = Math.max(Math.abs(dy - 3), Math.abs(dx - 3));
          setFuncModule(rr, cc, dist !== 2 && dist !== 4);
        }
      }
    }

    function drawAlignment(cr, cc) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dist = Math.max(Math.abs(dy), Math.abs(dx));
          setFuncModule(cr + dy, cc + dx, dist !== 1);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFuncModule(6, i, i % 2 === 0);
      setFuncModule(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const align = ALIGNMENT_POS[ver];
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) continue;
        drawAlignment(align[i], align[j]);
      }
    }

    // Reserve format info & dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][size - 1 - i] = 1;
      isFunc[size - 1 - i][8] = 1;
    }
    setFuncModule(size - 8, 8, true);

    // Version info for ver >= 7
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const verBits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((verBits >>> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFuncModule(a, b, bit);
        setFuncModule(b, a, bit);
      }
    }

    // Place data bits zigzag
    const allBits = [];
    for (let i = 0; i < finalBytes.length; i++) {
      for (let b = 7; b >= 0; b--) allBits.push((finalBytes[i] >>> b) & 1);
    }
    let bitIdx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            modules[r][c] = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
          }
        }
      }
    }

    // Apply Mask 0 ((r + c) % 2 === 0) - clean & reliable with format bits
    const maskPattern = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && (r + c) % 2 === 0) {
          modules[r][c] ^= 1;
        }
      }
    }

    // Format bits for ECC Level L (01) and Mask 0 (000) -> data = 0b01000
    const formatData = (0b01 << 3) | maskPattern;
    let rem = formatData;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const formatBits = ((formatData << 10) | rem) ^ 0x5412;

    const getBit = (idx) => ((formatBits >>> idx) & 1) === 1;
    // Top-left copy (col 8 vertical for bits 0..7, row 8 horizontal for bits 8..14)
    for (let i = 0; i <= 5; i++) setFuncModule(i, 8, getBit(i));
    setFuncModule(7, 8, getBit(6));
    setFuncModule(8, 8, getBit(7));
    setFuncModule(8, 7, getBit(8));
    for (let i = 9; i < 15; i++) setFuncModule(8, 14 - i, getBit(i));

    // Top-right (row 8, cols size-1..size-8 for bits 0..7) & bottom-left (col 8, rows size-7..size-1 for bits 8..14)
    for (let i = 0; i < 8; i++) setFuncModule(8, size - 1 - i, getBit(i));
    for (let i = 8; i < 15; i++) setFuncModule(size - 15 + i, 8, getBit(i));

    return { size, modules };
  }

  function toSVG(text, opts) {
    const options = Object.assign({ dark: "#102f5e", light: "#ffffff", margin: 3 }, opts || {});
    const { ver, finalBytes } = encodeData(text);
    const { size, modules } = buildMatrix(ver, finalBytes);
    const total = size + options.margin * 2;
    let path = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (modules[r][c]) {
          path += `M${c + options.margin},${r + options.margin}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="${options.light}"/><path d="${path}" fill="${options.dark}"/></svg>`;
  }

  global.QRCodeMini = { toSVG };
})(typeof window !== "undefined" ? window : globalThis);
