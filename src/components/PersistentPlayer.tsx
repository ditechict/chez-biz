import { useEffect, useRef } from "react";
import { ChevronDown, ChevronUp, ListMusic, Loader2, Music2, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudio } from "@/contexts/AudioContext";
import { featuredTracks } from "@/content/music";
import { artist } from "@/content/artist";

const timestamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function PersistentPlayer() {
  const audio = useAudio();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => { if (host.current) audio.mount(host.current); }, []);
  const progress = audio.duration ? audio.position / audio.duration : 0;

  return <aside aria-label="Persistent music player" className="player-dock fixed inset-x-0 bottom-0 z-[60] border-t border-primary/30 bg-card/95 backdrop-blur-xl">
    <div className={audio.expanded ? "mx-auto grid max-w-5xl gap-4 border-b border-border p-4 md:grid-cols-[1fr_280px]" : "player-embed-collapsed"}>
      <div className="min-w-0">
        <div ref={host} />
        <p role="status" className="mt-2 text-xs text-muted-foreground">{audio.unavailable ? "Spotify is unavailable. Check your connection or reload to retry." : "Spotify playback · previews may be limited by Spotify."}</p>
      </div>
      <div className="flex gap-1 overflow-x-auto md:flex-col" aria-label="Player queue">
        {featuredTracks.map((track, index) => <Button key={track.spotifyId} variant="ghost" onClick={() => audio.select(index)} disabled={!audio.ready} aria-pressed={audio.index === index} className={`shrink-0 justify-start text-sm hover:text-brand ${audio.index === index ? "text-primary" : "text-muted-foreground"}`}><span className="text-xs">{String(index + 1).padStart(2, "0")}</span>{track.title}</Button>)}
      </div>
    </div>
    <div className="mx-auto grid max-w-screen-2xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[280px_auto_minmax(0,1fr)_auto] md:gap-6 md:px-12">
      <div className="flex min-w-0 items-center gap-3">
        <div className="hidden h-11 w-11 shrink-0 items-center justify-center border border-primary/25 bg-primary/10 sm:flex"><Music2 className="h-5 w-5 text-primary" /></div>
        <div className="min-w-0"><p className="truncate text-sm font-medium">{featuredTracks[audio.index].title}</p><p className="truncate text-xs text-muted-foreground">{artist.name}</p></div>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" title="Previous track" aria-label="Previous track" disabled={!audio.ready} onClick={() => audio.select(audio.index - 1)}><SkipBack /></Button>
        <Button size="icon" className="rounded-full bg-brand text-brand-foreground hover:bg-brand-hover" aria-label={audio.playing ? "Pause music" : "Play music"} title={audio.playing ? "Pause music" : "Play music"} disabled={!audio.ready} onClick={audio.toggle}>{audio.buffering || (!audio.ready && !audio.unavailable) ? <Loader2 className="animate-spin" /> : audio.playing ? <Pause /> : <Play />}</Button>
        <Button variant="ghost" size="icon" title="Next track" aria-label="Next track" disabled={!audio.ready} onClick={() => audio.select(audio.index + 1)}><SkipForward /></Button>
      </div>
      <div className="col-span-3 flex min-w-0 items-center gap-3 md:col-span-1 md:col-start-3 md:row-start-1">
        <span className="w-8 text-xs tabular-nums text-muted-foreground">{timestamp(audio.position)}</span>
        <div className={`soundwave relative h-7 min-w-0 flex-1 ${audio.playing && !audio.buffering ? "soundwave-playing" : ""}`}>
          <svg viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full">
            {Array.from({ length: 80 }, (_, i) => { const height = 5 + ((i * 17 + i * i * 3) % 23); return <rect key={i} x={i * 5} y={(28 - height) / 2} width="2.5" height={height} rx="1" className={i / 80 <= progress ? "fill-brand" : "fill-muted-foreground/40"} />; })}
          </svg>
          <input type="range" aria-label="Playback position" min={0} max={audio.duration || 1} step={1} value={Math.min(audio.position, audio.duration || 1)} disabled={!audio.ready || !audio.duration} onChange={(event) => audio.seek(Number(event.target.value))} className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus:opacity-100 accent-brand" />
        </div>
        <span className="w-8 text-xs tabular-nums text-muted-foreground">{timestamp(audio.duration)}</span>
      </div>
      <Button variant="ghost" size="icon" aria-label={audio.expanded ? "Close player queue" : "Open player queue"} title={audio.expanded ? "Close player queue" : "Open player queue"} onClick={() => audio.setExpanded(!audio.expanded)} className="col-start-3 row-start-1 md:col-start-4"><ListMusic className="hidden md:block" />{audio.expanded ? <ChevronDown className="md:hidden" /> : <ChevronUp className="md:hidden" />}</Button>
    </div>
  </aside>;
}