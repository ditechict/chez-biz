import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Check, Copy, Download, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingForm } from "@/components/BookingForm";
import { usePressAssets } from "@/hooks/useSiteContent";
import { artist } from "@/content/artist";
import { featuredTracks } from "@/content/music";
import { featuredVideos } from "@/content/videos";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { useAudio } from "@/contexts/AudioContext";
import { downloadAsset, downloadPressKit } from "@/lib/press-downloads";
import { useToast } from "@/hooks/use-toast";

const fallbackPhotos = [
  { id: "portrait", title: "Che.z Bizzie — press portrait", file_url: "/press/press-shot.jpg" },
  { id: "studio", title: "Che.z Bizzie — studio session", file_url: "/press/studio-session.jpg" },
  { id: "stage", title: "Che.z Bizzie — live stage", file_url: "/press/live-stage.jpg" },
];

const Press = () => {
  const { data: assets = [], isLoading, isError } = usePressAssets();
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [bio, setBio] = useState("short");
  const { toast } = useToast();
  const audio = useAudio();
  const photosFromCloud = assets.filter((asset) => asset.asset_type === "photo" && asset.file_url);
  const photos = photosFromCloud.length ? photosFromCloud : fallbackPhotos;
  const logos = assets.filter((asset) => asset.asset_type === "logo" && asset.file_url);
  const downloadable = [...photos, ...logos].flatMap((asset) => asset.file_url ? [{ title: asset.title, url: asset.file_url }] : []);
  const download = async (id: string, action: () => Promise<void>) => {
    setBusy(id);
    try { await action(); } catch { toast({ title: "Download unavailable", description: "Please try again shortly.", variant: "destructive" }); }
    finally { setBusy(null); }
  };
  const copyBio = async () => {
    try { await navigator.clipboard.writeText(bio === "short" ? artist.shortBio : artist.longBio); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast({ title: "Could not copy biography", variant: "destructive" }); }
  };

  return <div className="min-h-screen bg-background text-foreground">
    <header className="flex items-center justify-between gap-4 px-6 py-6 md:px-12">
      <Button asChild variant="ghost" className="px-0 text-muted-foreground"><Link to="/"><ArrowLeft />Home</Link></Button>
      <Link to="/" className="text-sm font-heading sm:text-xl">{artist.nameUpper}</Link>
      <Button asChild variant="outline" size="sm"><a href="#booking">Booking<ArrowUpRight /></a></Button>
    </header>

    <section className="relative flex min-h-[480px] items-end overflow-hidden px-6 pb-12 pt-24 md:min-h-[580px] md:px-12">
      <img src="/press/studio-session.jpg" alt="Che.z Bizzie singing live" className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 bg-background/60" />
      <div className="relative max-w-3xl">
        <p className="mb-5 text-xs uppercase tracking-[0.2em] text-primary">Electronic press kit</p>
        <h1 className="text-5xl font-medium leading-tight md:text-7xl">{artist.nameUpper}</h1>
        <p className="mt-5 text-lg">{artist.genres}</p>
        <p className="mt-2 text-sm text-foreground/80">{artist.base} · Independent artist</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button disabled={busy !== null || isLoading} onClick={() => download("kit", () => downloadPressKit(downloadable))}>{busy === "kit" ? <Loader2 className="animate-spin" /> : <Download />}Download press kit</Button>
          <Button asChild variant="outline" className="bg-background/40"><a href="#booking">Booking inquiry<ArrowUpRight /></a></Button>
        </div>
      </div>
    </section>

    <nav aria-label="Press kit sections" className="flex flex-wrap gap-x-8 gap-y-3 border-y border-border px-6 py-5 text-sm text-muted-foreground md:px-12">
      {[['biography', 'Biography'], ['assets', 'Press assets'], ['listen', 'Listen & watch'], ['booking', 'Booking']].map(([id, label]) => <a key={id} href={`#${id}`} className="transition-colors hover:text-primary">{label}</a>)}
    </nav>

    <section id="biography" className="scroll-mt-6 grid gap-10 px-6 py-16 md:grid-cols-[1fr_2fr] md:px-12 md:py-24">
      <div><p className="mb-4 text-xs uppercase tracking-[0.2em] text-primary">01 / The artist</p><h2 className="text-3xl md:text-4xl">Biography</h2><dl className="mt-8 space-y-5 text-sm"><div><dt className="text-muted-foreground">Based in</dt><dd className="mt-1">{artist.base}</dd></div><div><dt className="text-muted-foreground">Active since</dt><dd className="mt-1">{artist.activeSince}</dd></div></dl></div>
      <Tabs value={bio} onValueChange={setBio}>
        <div className="mb-6 flex items-center justify-between gap-3"><TabsList><TabsTrigger value="short">Short bio</TabsTrigger><TabsTrigger value="full">Full bio</TabsTrigger></TabsList><Button variant="ghost" size="icon" onClick={copyBio} aria-label="Copy biography" title="Copy biography">{copied ? <Check /> : <Copy />}</Button></div>
        <TabsContent value="short"><p className="text-lg leading-relaxed md:text-xl">{artist.shortBio}</p></TabsContent>
        <TabsContent value="full" className="space-y-5 text-lg leading-relaxed text-muted-foreground">{artist.longBio.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</TabsContent>
        {copied && <p role="status" className="mt-3 text-sm text-primary">Biography copied</p>}
      </Tabs>
    </section>

    <section id="assets" className="scroll-mt-6 border-t border-border px-6 py-16 md:px-12 md:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><div><p className="mb-4 text-xs uppercase tracking-[0.2em] text-primary">02 / Press assets</p><h2 className="text-3xl md:text-4xl">Photography & marks</h2></div><Button variant="outline" disabled={busy !== null || isLoading} onClick={() => download("kit", () => downloadPressKit(downloadable))}><Download />{busy === "kit" ? "Preparing archive…" : "Download all"}</Button></div>
      {isError && <p role="status" className="mb-5 text-sm text-muted-foreground">Showing the available local press photos.</p>}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{photos.map((photo) => photo.file_url ? <article key={photo.id} className="min-w-0"><img src={photo.file_url} alt={photo.title} loading="lazy" className="aspect-[4/5] w-full object-cover" /><div className="mt-3 flex items-center justify-between gap-3"><p className="text-sm">{photo.title}</p><Button variant="ghost" size="icon" aria-label={`Download ${photo.title}`} title={`Download ${photo.title}`} disabled={busy !== null} onClick={() => download(photo.id, () => downloadAsset(photo.file_url || '', photo.title))}>{busy === photo.id ? <Loader2 className="animate-spin" /> : <Download />}</Button></div></article> : null)}</div>
      {logos.length > 0 && <div className="mt-12 flex flex-wrap gap-8">{logos.map((logo) => logo.file_url ? <article key={logo.id}><img src={logo.file_url} alt={logo.title} className="h-40 w-40 object-contain" /><Button variant="outline" disabled={busy !== null} onClick={() => download(logo.id, () => downloadAsset(logo.file_url || '', logo.title))}><Download />{logo.title}</Button></article> : null)}</div>}
    </section>

    <section id="listen" className="scroll-mt-6 border-t border-border px-6 py-16 md:px-12 md:py-24">
      <p className="mb-4 text-xs uppercase tracking-[0.2em] text-primary">03 / Selected work</p><h2 className="mb-10 text-3xl md:text-4xl">Listen & watch</h2>
      <div className="mb-12 divide-y divide-border border-y border-border">{featuredTracks.map((track, index) => <div key={track.spotifyId} className="flex items-center justify-between gap-4 py-5"><div className="min-w-0"><h3 className="text-xl">{track.title}</h3><p className="mt-2 max-w-xl text-sm text-muted-foreground">{track.description}</p></div><Button variant="ghost" size="icon" title={`Play ${track.title}`} aria-label={`Play ${track.title}`} className="shrink-0 text-brand hover:text-brand" onClick={() => audio.select(index)}><Play /></Button></div>)}</div>
      <div className="grid gap-8 md:grid-cols-2">{featuredVideos.slice(0, 2).map((video) => <article key={video.youtubeId}><YouTubeEmbed youtubeId={video.youtubeId} title={video.title} /><h3 className="mt-4 text-lg">{video.title}</h3></article>)}</div>
    </section>

    <section id="booking" className="scroll-mt-6 border-t border-border bg-card/40 px-6 py-16 md:px-12 md:py-24"><p className="mb-4 text-xs uppercase tracking-[0.2em] text-primary">04 / Booking</p><h2 className="mb-10 text-3xl md:text-4xl">Bring Che.z Bizzie to your stage.</h2><BookingForm publicInquiry /></section>
    <footer className="flex flex-wrap justify-between gap-6 border-t border-border px-6 py-10 text-sm text-muted-foreground md:px-12"><p>© {new Date().getFullYear()} {artist.name}</p><Link to="/events" className="hover:text-primary">Live dates<ArrowUpRight className="ml-2 inline h-4 w-4" /></Link></footer>
  </div>;
};
export default Press;
