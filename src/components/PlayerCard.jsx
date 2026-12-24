import { useEffect, useRef } from "react";
import { Download, Share2 } from "lucide-react";
import { useLang } from "../i18n";

const WIDTH = 720;
const HEIGHT = 1000;
const FONTS = ["800 100px 'Barlow Condensed'", "700 48px 'Barlow Condensed'", "700 48px Khand", "600 34px Barlow", "600 34px Mukta"];

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

/** Makes the text smaller until it fits, and returns the size used. */
function fitText(ctx, text, x, y, size, maxWidth) {
  do ctx.font = `800 ${size}px "Barlow Condensed", Khand`;
  while (ctx.measureText(text).width > maxWidth && (size -= 4) > 24);
  ctx.fillText(text, x, y);
  return size;
}

function draw(ctx, { name, role, number, team, tournament }, photo, ball) {
  ctx.fillStyle = "#f9b200";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // picture area
  ctx.save();
  ctx.beginPath();
  ctx.rect(40, 40, WIDTH - 80, 600);
  ctx.clip();
  ctx.fillStyle = "#12382a";
  ctx.fillRect(0, 0, WIDTH, 640);
  if (photo) {
    const scale = Math.max((WIDTH - 80) / photo.width, 600 / photo.height);
    const [w, h] = [photo.width * scale, photo.height * scale];
    ctx.drawImage(photo, (WIDTH - w) / 2, 40 + (600 - h) / 3, w, h);
  } else {
    ctx.fillStyle = "#1c4d3b";
    ctx.textAlign = "center";
    ctx.font = '800 560px "Barlow Condensed", Khand';
    ctx.fillText(number || "?", WIDTH / 2, 535);
  }
  if (ball) ctx.drawImage(ball, WIDTH - 210, 470, 250, 250);
  ctx.restore();

  // number plate, like the ones hung on a scoreboard
  if (photo && number) {
    ctx.fillStyle = "#1f2328";
    ctx.fillRect(40, 40, 170, 130);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    fitText(ctx, number, 125, 143, 120, 140);
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#1f2328";
  fitText(ctx, name.toUpperCase(), 40, 760, 116, WIDTH - 80);
  ctx.font = '700 48px "Barlow Condensed", Khand';
  ctx.fillText(team.trim() ? `${role}, ${team.trim()}` : role, 40, 825, WIDTH - 80);

  ctx.fillRect(40, 868, WIDTH - 80, 4);
  ctx.font = '600 34px Barlow, Mukta';
  ctx.fillText(tournament, 40, 926, WIDTH - 260);
  ctx.textAlign = "right";
  ctx.font = '800 38px "Barlow Condensed", Khand';
  ctx.fillText("CRICFOLIO", WIDTH - 40, 928);
}

// Computers also offer a share window, but people there expect a download.
const canShareFiles = matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [new File([], "card.png", { type: "image/png" })] }));

/** Drawn on a canvas, so what you see is exactly the picture you share. */
export default function PlayerCard({ name, role, number, team, tournament, photo, canSave }) {
  const { t } = useLang();
  const canvas = useRef(null);
  const title = name.trim() || t("Your name");
  const roleText = t(role);
  const footer = tournament || t("Ready to play");

  useEffect(() => {
    let current = true;
    const fonts = FONTS.map((font) => document.fonts.load(font, "Aक"));
    Promise.all([loadImage(photo), loadImage("/images/leather-ball.webp"), Promise.allSettled(fonts)]).then(([picture, ball]) => {
      if (current && canvas.current) draw(canvas.current.getContext("2d"), { name: title, role: roleText, number, team, tournament: footer }, picture, ball);
    });
    return () => {
      current = false;
    };
  }, [title, roleText, number, team, footer, photo]);

  const save = () =>
    canvas.current.toBlob((blob) => {
      const fileName = `${name.trim().toLowerCase().replace(/\s+/g, "-") || "player"}-card.png`;
      if (canShareFiles) {
        navigator.share({ files: [new File([blob], fileName, { type: "image/png" })] }).catch(() => {}); // closed without sharing
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

  return (
    <div className="mx-auto w-full max-w-[19rem] md:sticky md:top-28 md:max-w-[22rem]">
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={t("Player card for {name}", { name: title })} className={`w-full rounded shadow-[0_18px_40px_-18px_rgba(31,35,40,0.6)] ${canSave ? "card-in" : ""}`} />
      {canSave && (
        <button type="button" onClick={save} className="btn btn-line mt-5 w-full">
          {canShareFiles ? <Share2 size={20} aria-hidden="true" /> : <Download size={20} aria-hidden="true" />}
          {canShareFiles ? t("Share your card") : t("Download your card")}
        </button>
      )}
    </div>
  );
}
