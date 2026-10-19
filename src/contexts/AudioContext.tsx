import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { featuredTracks } from "@/content/music";

interface PlaybackEvent { data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number } }
interface SpotifyController {
  loadUri: (uri: string) => void;
  togglePlay: () => void;
  play: () => void;
  seek: (seconds: number) => void;
  destroy: () => void;
  addListener: (name: string, callback: (event: PlaybackEvent) => void) => void;
}
interface SpotifyApi { createController: (element: HTMLElement, options: { uri: string; width: string; height: number }, callback: (controller: SpotifyController) => void) => void }
declare global { interface Window { onSpotifyIframeApiReady?: (api: SpotifyApi) => void } }

const AudioContext = createContext<{
  index: number; playing: boolean; buffering: boolean; ready: boolean; unavailable: boolean;
  position: number; duration: number; expanded: boolean; setExpanded: (value: boolean) => void;
  select: (index: number) => void; toggle: () => void; seek: (seconds: number) => void;
  mount: (element: HTMLElement) => void;
} | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const controller = useRef<SpotifyController>();
  const mounted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const mount = (element: HTMLElement) => {
    if (mounted.current) return;
    mounted.current = true;
    timer.current = setTimeout(() => setUnavailable(true), 15000);
    window.onSpotifyIframeApiReady = (api) => {
      api.createController(element, { uri: `spotify:track:${featuredTracks[0].spotifyId}`, width: "100%", height: 152 }, (instance) => {
        controller.current = instance;
        instance.addListener("ready", () => {
          clearTimeout(timer.current);
          setReady(true);
          setUnavailable(false);
        });
        instance.addListener("playback_update", ({ data }) => {
          setPlaying(!data.isPaused);
          setBuffering(data.isBuffering);
          setPosition(data.position / 1000);
          setDuration(data.duration / 1000);
        });
      });
    };
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => setUnavailable(true);
    document.body.appendChild(script);
  };

  useEffect(() => () => { clearTimeout(timer.current); controller.current?.destroy(); }, []);
  const select = (next: number) => {
    const normalized = (next + featuredTracks.length) % featuredTracks.length;
    if (!controller.current || !ready) { setExpanded(true); return; }
    if (normalized !== index) {
      setIndex(normalized);
      setPosition(0);
      setDuration(0);
      setPlaying(false);
      controller.current.loadUri(`spotify:track:${featuredTracks[normalized].spotifyId}`);
    }
    setExpanded(true);
    controller.current.play();
  };

  return <AudioContext.Provider value={{ index, playing, buffering, ready, unavailable, position, duration, expanded, setExpanded, select, mount,
    toggle: () => { setExpanded(true); controller.current?.togglePlay(); },
    seek: (seconds) => controller.current?.seek(seconds),
  }}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) throw new Error("AudioProvider is required");
  return context;
}