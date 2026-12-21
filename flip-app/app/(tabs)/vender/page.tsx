"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";
import { Button, ButtonLink, Notice } from "@/components/ui";
import { MAX_PHOTOS, addFiles, removePhoto, useDraft } from "@/lib/draft";

export default function Vender() {
  const { photos } = useDraft();
  const [errors, setErrors] = useState<string[]>([]);
  const cam = useRef<HTMLInputElement>(null), gal = useRef<HTMLInputElement>(null);
  const onFiles = (files: FileList | null) => { if (files?.length) setErrors(addFiles(files)); };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Vender</h1>
        <p className="text-ink-soft">Subí hasta {MAX_PHOTOS} fotos. La primera será la portada. Buena luz y fondo liso ayudan a vender más rápido.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => cam.current?.click()}><Camera className="h-5 w-5" aria-hidden="true" />Sacar foto</Button>
        <Button variant="secondary" onClick={() => gal.current?.click()}><ImagePlus className="h-5 w-5" aria-hidden="true" />Galería</Button>
        <input ref={cam} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden aria-label="Sacar foto" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        <input ref={gal} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden aria-label="Elegir fotos de la galería" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </div>

      {errors.length > 0 && <Notice tone="danger" title="No pudimos agregar algunas fotos">{errors.map((e) => <span key={e} className="block">{e}</span>)}</Notice>}

      {photos.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2" aria-label="Fotos seleccionadas">
          {photos.map((p, i) => (
            <li key={p.url} className="rise relative aspect-square overflow-hidden rounded-2xl bg-sunken">
              <Image src={p.url} alt={`Foto ${i + 1}${i === 0 ? " (portada)" : ""}`} fill unoptimized className="object-cover" />
              {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">Portada</span>}
              <button type="button" aria-label={`Quitar foto ${i + 1}`} onClick={() => removePhoto(i)} className="press absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-white/90"><X className="h-4 w-4" aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid aspect-[4/3] place-items-center rounded-[var(--radius-card)] border-2 border-dashed border-line text-center text-ink-soft">
          <p className="max-w-[16rem]">Todavía no agregaste fotos.<br />Tus fotos no salen del dispositivo en esta versión.</p>
        </div>
      )}

      <ButtonLink href="/vender/ia" block aria-disabled={photos.length === 0} className={photos.length === 0 ? "pointer-events-none opacity-50" : ""}>Continuar</ButtonLink>
      <ButtonLink href="/vender/ia" variant="ghost" block>Continuar sin fotos (solo para probar la demo)</ButtonLink>
    </div>
  );
}
