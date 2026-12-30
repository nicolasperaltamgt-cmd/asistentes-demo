#!/usr/bin/env python3
"""Comparativa 4:5 para LinkedIn. Requiere ffmpeg/ffprobe con drawtext.

  python3 editar.py             # exporta salida/comparativa_linkedin.mp4 + portada
  python3 editar.py --portada   # solo la portada

config.json > "escenas": [[inicio_seg, duracion_seg], ...] debe sumar 15 s.
Vacio = 3 tramos de 5 s elegidos automaticamente (inicio, medio y cierre,
ajustados al corte de plano mas cercano). Revisar siempre esa seleccion.
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path

BASE = Path(__file__).resolve().parent
W, H, FPS, SR = 1080, 1350, 30, 48000
FONDO, TINTA, GRIS = "0xF5F2EC", "0x141414", "0x6B675F"
BLOQUE, LUFS = 15.0, -16.0
VH, VY = 608, 371            # ventana 16:9 a todo el ancho
BOLD, REG = BASE / "fonts/titulo.otf", BASE / "fonts/texto.otf"
BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
A709 = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv"
ENC = ["-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
       "-r", str(FPS), "-video_track_timescale", "15360", *BT709,
       "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2"]


def run(cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"Error en {cmd[0]}:\n{r.stderr[-2500:]}")
    return r


def ff(*args):
    return run(["ffmpeg", "-hide_banner", "-nostdin", "-y", *args])


def esc(p):
    return str(p).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")


class Textos:
    """drawtext via textfile: evita problemas de escape con tildes, % y comillas."""
    def __init__(self, tmp):
        self.tmp, self.n = tmp, 0

    def __call__(self, texto, y, size, font=REG, color=TINTA, x="72"):
        self.n += 1
        f = self.tmp / f"t{self.n}.txt"
        f.write_text(texto, encoding="utf-8")
        return (f"drawtext=fontfile='{esc(font)}':textfile='{esc(f)}':expansion=none:"
                f"fontsize={size}:fontcolor={color}:x={x}:y={y}:y_align=font")


def probe(p):
    d = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                        "-of", "json", p]).stdout)
    tipos = {s["codec_type"] for s in d["streams"]}
    if "video" not in tipos:
        sys.exit(f"{p}: no tiene video")
    return float(d["format"]["duration"]), "audio" in tipos


def escenas_auto(p, dur):
    if dur < BLOQUE:
        sys.exit(f"{p}: dura {dur:.1f}s, se necesitan al menos {BLOQUE:.0f}s")
    log = ff("-i", p, "-an", "-vf", "select='gt(scene,0.25)',showinfo", "-f", "null", "-").stderr
    cortes = [0.0] + [float(x) for x in re.findall(r"pts_time:([\d.]+)", log)]
    n, largo, out, fin = 3, BLOQUE / 3, [], 0.0
    for i in range(n):
        ideal = (dur - largo) * i / (n - 1)
        tope = dur - largo * (n - i)              # deja lugar a los tramos siguientes
        cand = [c for c in cortes if fin <= c <= tope and abs(c - ideal) <= 3]
        ini = min(cand, key=lambda c: abs(c - ideal)) if cand else min(max(ideal, fin), tope)
        out.append([round(ini, 3), largo])
        fin = ini + largo
    return out


def validar(escenas, dur, nombre):
    total = sum(d for _, d in escenas)
    if abs(total - BLOQUE) > 0.02:
        sys.exit(f"{nombre}: las escenas suman {total:.2f}s y deben sumar {BLOQUE:.0f}s")
    for ini, d in escenas:
        if ini < 0 or d <= 0 or ini + d > dur + 0.05:
            sys.exit(f"{nombre}: escena [{ini}, {d}] fuera del archivo ({dur:.2f}s)")


def ganancia(wav):
    """Ganancia fija hacia -16 LUFS, sin superar -1 dBTP: no altera la dinamica original."""
    log = ff("-i", wav, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    res = log[log.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", res)
    p = re.search(r"Peak:\s+(-?[\d.]+) dBFS", res)
    if not i or not p or float(i[1]) <= -69:
        return 0.0
    return min(LUFS - float(i[1]), -1.0 - float(p[1]))


def placa(vf, dur, out):
    ff("-f", "lavfi", "-i", f"color={FONDO}:s={W}x{H}:r={FPS}:d={dur},format=gbrp,{A709}",
       "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-vf", ",".join(vf),
       "-t", dur, *ENC, out)


def bloque(c, t, tmp, out):
    src = BASE / c["archivo"]
    dur, audio = probe(src)
    esc_ = c["escenas"] or escenas_auto(src, dur)
    validar(esc_, dur, c["titulo"])
    print(f"{c['titulo']}: {esc_}")
    ins, fc = [], []
    for i, (ini, d) in enumerate(esc_):
        ins += ["-ss", ini, "-t", d, "-i", src]
        fc.append(f"[{i}:v:0]fps={FPS},scale={W}:{VH}:force_original_aspect_ratio=decrease:"
                  f"flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,"
                  f"setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,pad={W}:{VH}:(ow-iw)/2:(oh-ih)/2:color={FONDO},setsar=1,"
                  f"tpad=stop_mode=clone:stop_duration=1,trim=duration={d},setpts=PTS-STARTPTS[v{i}]")
        a = f"[{i}:a:0]" if audio else f"anullsrc=r={SR}:cl=stereo,"
        fc.append(f"{a}aresample={SR},aformat=channel_layouts=stereo,apad,atrim=duration={d},"
                  f"asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d - 0.03}:d=0.03[a{i}]")
    n = len(esc_)
    fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][a]")
    capa = [f"pad={W}:{H}:0:{VY}:color={FONDO}",
            t(c["titulo"], 196, 60, BOLD), t(c["campana"], 278, 32, color=GRIS),
            t(c["etiqueta"], VY + VH + 36, 36, BOLD)]
    capa += [t(l, 1180 + 42 * i, 27, color=GRIS) for i, l in enumerate(c["creditos"])]
    fc.append("[vc]" + ",".join(capa) + "[v]")
    crudo = tmp / f"crudo_{out.name}"
    ff(*ins, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
       "-t", BLOQUE, *ENC, crudo)
    ff("-i", crudo, "-c:v", "copy", "-af", f"volume={ganancia(crudo):.2f}dB",
       "-c:a", "pcm_s16le", out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(BASE / "config.json"))
    ap.add_argument("--salida", default=str(BASE / "salida"))
    ap.add_argument("--portada", action="store_true")
    o = ap.parse_args()
    cfg = json.loads(Path(o.config).read_text(encoding="utf-8"))
    ml, cc = cfg["mercadolibre"], cfg["cocacola"]
    sal = Path(o.salida)
    sal.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        t = Textos(tmp)
        titulo = [t("Dos gigantes.", 500, 88, BOLD), t("Dos formas de", 610, 88, BOLD),
                  t("hacer publicidad.", 720, 88, BOLD)]
        pie = [t("Mercado Libre  /  Coca-Cola", 1180, 32), t("Navidad 2026", 1226, 32, color=GRIS)]
        jpg = sal / "portada_linkedin.jpg"
        ff("-f", "lavfi", "-i", f"color={FONDO}:s={W}x{H}", "-vf", ",".join(titulo + pie),
           "-frames:v", 1, "-update", 1, "-pix_fmt", "yuvj444p", "-q:v", 2, jpg)
        print("OK", jpg)
        if o.portada:
            return
        falta = [c["archivo"] for c in (ml, cc) if not (BASE / c["archivo"]).is_file()]
        if falta:
            sys.exit("Faltan los originales autorizados: " + ", ".join(falta))
        p = [tmp / f"{i}.mov" for i in range(4)]
        placa(titulo + pie, 3, p[0])
        bloque(ml, t, tmp, p[1])
        bloque(cc, t, tmp, p[2])
        fin = [t("¿Con cuál", 420, 104, BOLD), t("te quedás?", 545, 104, BOLD)]
        y = 960
        for c in (ml, cc):
            fin.append(t(f"{c['titulo']} — {c['campana']}", y, 27, BOLD))
            fin += [t(l, y + 40 * (i + 1), 27, color=GRIS) for i, l in enumerate(c["creditos"])]
            y += 160
        placa(fin, 3, p[3])
        lista = tmp / "lista.txt"
        lista.write_text("".join(f"file '{x.as_posix()}'\n" for x in p))
        mp4 = sal / "comparativa_linkedin.mp4"
        ff("-f", "concat", "-safe", 0, "-i", lista, "-c:v", "libx264", "-preset", "slow",
           "-crf", 18, "-profile:v", "high", "-pix_fmt", "yuv420p", *BT709, "-r", FPS,
           "-c:a", "aac", "-b:a", "192k", "-t", 36, "-movflags", "+faststart", mp4)
        dur, _ = probe(mp4)
        print(f"OK {mp4} ({dur:.2f}s)")


if __name__ == "__main__":
    main()
