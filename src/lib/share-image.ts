// Draws the 1080x1350 share card straight onto a canvas (no image library), browser-only.
import { SHARE_MARK } from "@/data/texts";

export const SHARE_WIDTH = 1080;
export const SHARE_HEIGHT = 1350;

export interface ShareCardData {
  question: string;
  quote: string;
  name: string;
  role: string;
  initial: string;
  frameColor: string;
  onFrame: "light" | "dark";
  portrait: string | null;
}

// Canvas cannot read the CSS tokens, so these mirror src/styles.css.
const CREAM = "#FFF6E8";
const WHITE = "#FFFFFF";
const PLUM = "#2B1A1F";
const SECONDARY = "#6B5560";
const GOLD = "#D9A441";

const DISPLAY = '"Sofia Sans Extra Condensed", "Sofia Sans", sans-serif';
const SANS = '"Sofia Sans", sans-serif';
const QUOTE = '"Lora", Georgia, serif';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function loadFonts(sample: string) {
  try {
    await Promise.all([
      document.fonts.load(`italic 600 72px ${QUOTE}`, sample),
      document.fonts.load(`700 72px ${DISPLAY}`, sample),
      document.fonts.load(`600 40px ${SANS}`, sample),
      document.fonts.load(`400 40px ${SANS}`, sample),
    ]);
  } catch {
    // draw with fallback fonts
  }
}

export async function drawShareCard(canvas: HTMLCanvasElement, data: ShareCardData) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await loadFonts(`${data.quote} ${data.name} ${data.role} ${data.question} ${SHARE_MARK}`);
  const portrait = data.portrait ? await loadImage(data.portrait) : null;

  const W = SHARE_WIDTH;
  const H = SHARE_HEIGHT;
  const center = W / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);

  // Card with the hero's frame colour as border
  const m = 56;
  roundedRect(ctx, m, m, W - 2 * m, H - 2 * m, 64);
  ctx.fillStyle = WHITE;
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = data.frameColor;
  ctx.stroke();

  // Portrait tile
  const size = 250;
  const px = center - size / 2;
  const py = 130;
  roundedRect(ctx, px, py, size, size, 56);
  ctx.fillStyle = data.frameColor;
  ctx.fill();
  if (portrait) {
    ctx.save();
    roundedRect(ctx, px + 10, py + 10, size - 20, size - 20, 48);
    ctx.clip();
    ctx.drawImage(portrait, px + 10, py + 10, size - 20, size - 20);
    ctx.restore();
  } else {
    ctx.fillStyle = data.onFrame === "dark" ? PLUM : WHITE;
    ctx.font = `700 180px ${DISPLAY}`;
    ctx.fillText(data.initial, center, py + size / 2 + 62);
  }

  // Question
  ctx.fillStyle = SECONDARY;
  ctx.font = `600 38px ${SANS}`;
  const questionLines = wrap(ctx, data.question, W - 280).slice(0, 2);
  let y = py + size + 84;
  for (const line of questionLines) {
    ctx.fillText(line, center, y);
    y += 50;
  }

  // Decorative gold rule
  ctx.fillStyle = GOLD;
  roundedRect(ctx, center - 60, y + 6, 120, 10, 5);
  ctx.fill();

  // Quote: shrink until it fits the space above the name
  const quoteTop = y + 70;
  const quoteBottom = H - 330;
  const quoteText = `„${data.quote}“`;
  let fontSize = 88;
  let lines: string[] = [];
  let lineHeight = 0;
  for (; fontSize >= 40; fontSize -= 4) {
    ctx.font = `italic 600 ${fontSize}px ${QUOTE}`;
    lines = wrap(ctx, quoteText, W - 260);
    lineHeight = Math.round(fontSize * 1.28);
    if (lines.length * lineHeight <= quoteBottom - quoteTop) break;
  }
  ctx.fillStyle = PLUM;
  let qy = quoteTop + (quoteBottom - quoteTop - lines.length * lineHeight) / 2 + fontSize;
  for (const line of lines) {
    ctx.fillText(line, center, qy);
    qy += lineHeight;
  }

  // Name, role, mark
  ctx.fillStyle = PLUM;
  ctx.font = `700 84px ${DISPLAY}`;
  ctx.fillText(data.name, center, H - 222);
  ctx.fillStyle = SECONDARY;
  ctx.font = `400 38px ${SANS}`;
  ctx.fillText(data.role, center, H - 168);
  ctx.font = `600 28px ${SANS}`;
  ctx.fillText(SHARE_MARK, center, H - 104);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Phone share sheet when it accepts image files, otherwise a download. */
export async function shareOrDownload(blob: Blob, filename: string, title: string) {
  const file = new File([blob], filename, { type: "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}
