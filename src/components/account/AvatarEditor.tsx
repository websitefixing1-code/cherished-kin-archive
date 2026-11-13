import { useCallback, useRef, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { errMsg } from "@/lib/accountApi";
import { validateFileUpload } from "@/lib/security";

const cropToBlob = async (src: string, area: Area): Promise<Blob> => {
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const canvas = document.createElement("canvas");
  const size = Math.min(512, area.width);
  canvas.width = size; canvas.height = size;
  canvas.getContext("2d")!.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, size, size);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not process image"))), "image/webp", 0.9));
};

interface Props { userId: string; url?: string | null; fallback: string; onChange: (url: string | null) => Promise<void> }

export const AvatarEditor = ({ userId, url, fallback, onChange }: Props) => {
  const input = useRef<HTMLInputElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  const onFile = (f?: File) => {
    if (!f) return;
    const v = validateFileUpload(f, "image", 5);
    if (!v.valid || f.type === "image/gif") { toast({ title: "Invalid photo", description: v.error || "Use JPG, PNG or WebP.", variant: "destructive" }); return; }
    setSrc(URL.createObjectURL(f)); setZoom(1); setCrop({ x: 0, y: 0 });
  };
  const onComplete = useCallback((_: Area, px: Area) => setArea(px), []);

  const save = async () => {
    if (!src || !area) return;
    setBusy(true);
    try {
      const blob = await cropToBlob(src, area);
      const path = `${userId}/avatar-${Date.now()}.webp`;
      const { error } = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/webp", upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      await removeOld();
      await onChange(data.publicUrl);
      setSrc(null);
    } catch (e) { toast({ title: "Upload failed", description: errMsg(e), variant: "destructive" }); }
    setBusy(false);
  };

  const removeOld = async () => {
    const m = url?.match(/\/avatars\/(.+)$/);
    if (m) await supabase.storage.from("avatars").remove([decodeURIComponent(m[1])]);
  };

  const remove = async () => {
    setBusy(true);
    try { await removeOld(); await onChange(null); } catch (e) { toast({ title: "Could not remove photo", description: errMsg(e), variant: "destructive" }); }
    setBusy(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar className="h-20 w-20 border-2 border-primary/50"><AvatarImage src={url || undefined} alt="Profile photo" /><AvatarFallback className="bg-primary/10 text-2xl font-black text-primary">{fallback}</AvatarFallback></Avatar>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={busy}><Camera /> {url ? "Change photo" : "Upload photo"}</Button>
        {url && <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={remove} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Trash2 />} Remove</Button>}
      </div>
      <Dialog open={!!src} onOpenChange={(o) => !o && !busy && setSrc(null)}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-md">
          <DialogHeader><DialogTitle>Crop your photo</DialogTitle></DialogHeader>
          <div className="relative h-64 w-full overflow-hidden rounded-xl bg-muted sm:h-72">
            {src && <Cropper image={src} crop={crop} zoom={zoom} aspect={1} cropShape="round" onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onComplete} />}
          </div>
          <div className="space-y-2"><p className="text-xs text-muted-foreground">Zoom</p><Slider min={1} max={3} step={0.05} value={[zoom]} onValueChange={(v) => setZoom(v[0])} /></div>
          <DialogFooter className="gap-2"><Button variant="outline" onClick={() => setSrc(null)} disabled={busy}>Cancel</Button><Button onClick={save} disabled={busy || !area}>{busy && <Loader2 className="animate-spin" />} Save photo</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
