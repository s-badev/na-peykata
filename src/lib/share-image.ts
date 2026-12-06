// Draws the 1080x1350 share card straight onto a canvas (no image library), browser-only.
import { SHARE_MARK } from "@/data/texts";

export const SHARE_WIDTH = 1080;
export const SHARE_HEIGHT = 1350;

export interface ShareCardData {
  question: string;
  quote: string;
  name: string;
  role: string;
  frameColor: string;
  portrait: string;
}

// Canvas cannot read the CSS tokens, so these mirror src/styles.css.
const CREAM = "#FFF6E8";
const WHITE = "#FFFFFF";
const PLUM = "#2B1A1F";
const PLUM_RGB = "43, 26, 31";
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
  const portrait = await loadImage(data.portrait);

  const W = SHARE_WIDTH;
  const H = SHARE_HEIGHT;
  const left = 110;
  const textWidth = W - left - 90;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // The portrait fills the card, anchored to the top so the face stays in view.
  ctx.fillStyle = PLUM;
  ctx.fillRect(0, 0, W, H);
  if (portrait) {
    const scale = Math.max(W / portrait.width, H / portrait.height);
    const dw = portrait.width * scale;
    const dh = portrait.height * scale;
    ctx.drawImage(portrait, (W - dw) / 2, 0, dw, dh);
  }

  // Dark plum under every line of text
  const scrim = ctx.createLinearGradient(0, H * 0.26, 0, H);
  scrim.addColorStop(0, `rgba(${PLUM_RGB}, 0)`);
  scrim.addColorStop(0.3, `rgba(${PLUM_RGB}, 0.74)`);
  scrim.addColorStop(0.52, `rgba(${PLUM_RGB}, 0.93)`);
  scrim.addColorStop(1, `rgba(${PLUM_RGB}, 0.98)`);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Question
  ctx.fillStyle = CREAM;
  ctx.font = `600 34px ${SANS}`;
  const question = wrap(ctx, data.question, textWidth)[0] ?? "";
  ctx.fillText(question, left, 712);

  // Quote: shrink until it fits the space above the name
  const quoteTop = 750;
  const quoteBottom = 1040;
  const quoteText = `„${data.quote}“`;
  let fontSize = 84;
  let lines: string[] = [];
  let lineHeight = 0;
  for (; fontSize >= 40; fontSize -= 4) {
    ctx.font = `italic 600 ${fontSize}px ${QUOTE}`;
    lines = wrap(ctx, quoteText, textWidth);
    lineHeight = Math.round(fontSize * 1.24);
    if (lines.length * lineHeight <= quoteBottom - quoteTop) break;
  }
  const blockHeight = lines.length * lineHeight;
  const blockTop = quoteTop + (quoteBottom - quoteTop - blockHeight) / 2;

  // Decorative gold bar beside the quote
  ctx.fillStyle = GOLD;
  roundedRect(ctx, left - 46, blockTop + 8, 12, blockHeight - 8, 6);
  ctx.fill();

  ctx.fillStyle = WHITE;
  let qy = blockTop + fontSize;
  for (const line of lines) {
    ctx.fillText(line, left, qy);
    qy += lineHeight;
  }

  // Thin line in the hero's colour, then name, role and the mark
  ctx.fillStyle = data.frameColor;
  roundedRect(ctx, left, H - 276, 120, 10, 5);
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.font = `700 96px ${DISPLAY}`;
  ctx.fillText(data.name, left, H - 172);
  ctx.fillStyle = CREAM;
  ctx.font = `600 32px ${SANS}`;
  ctx.fillText(data.role.toLocaleUpperCase("bg"), left, H - 122);
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(SHARE_MARK, left, H - 64);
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
