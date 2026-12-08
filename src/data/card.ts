// Draws branded square images (certificates, winner cards) on a canvas and downloads them as PNG.
export function card(title: string, lines: string[], foot: string, w = 1080, h = 1080) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!;
  x.fillStyle = '#0b0b14'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, w, 0); ['#ff7a59', '#f0438a', '#a855f7', '#6366f1'].forEach((col, i) => g.addColorStop(i / 3, col));
  x.fillStyle = g; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18);
  x.strokeStyle = 'rgba(167,139,250,.5)'; x.lineWidth = 2; x.strokeRect(48, 66, w - 96, h - 132);
  x.textAlign = 'center'; x.fillStyle = '#a78bfa'; x.font = '700 30px Manrope, sans-serif'; x.fillText('TRADE ROUTE MALAYALAM', w / 2, 230);
  x.fillStyle = '#f4f4fa'; x.font = '600 76px Fraunces, Georgia, serif'; x.fillText(title, w / 2, 380);
  let y = 500; lines.forEach((l, i) => { x.font = i === 0 ? '700 58px Manrope, sans-serif' : '500 36px Manrope, sans-serif'; x.fillStyle = i === 0 ? '#c4b5fd' : '#d6d6e6'; x.fillText(l, w / 2, y); y += i === 0 ? 96 : 62; });
  x.fillStyle = '#a3a3bd'; x.font = '500 26px Manrope, sans-serif'; x.fillText(foot, w / 2, h - 110);
  return c;
}
export function download(c: HTMLCanvasElement, name: string) { const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = name; a.click(); }
