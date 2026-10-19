import { zipSync, strToU8 } from "fflate";
import { artist } from "@/content/artist";

export function saveDownload(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAsset(url: string, title: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Download unavailable");
  const extension = new URL(url, window.location.origin).pathname.split(".").pop() || "jpg";
  saveDownload(await response.blob(), `${title.replace(/[^a-z0-9]/gi, "-")}.${extension}`);
}

export async function downloadPressKit(assets: { title: string; url: string }[]) {
  const files: Record<string, Uint8Array> = {
    "Che-z-Bizzie-Biography.txt": strToU8(`${artist.name}\n${artist.genres}\n${artist.base}\n\nSHORT BIO\n${artist.shortBio}\n\nFULL BIO\n${artist.longBio}`),
  };
  await Promise.all(assets.map(async (asset, index) => {
    const response = await fetch(asset.url);
    if (!response.ok) throw new Error("An asset could not be downloaded");
    const extension = new URL(asset.url, window.location.origin).pathname.split(".").pop() || "jpg";
    files[`assets/${index + 1}-${asset.title.replace(/[^a-z0-9]/gi, "-")}.${extension}`] = new Uint8Array(await response.arrayBuffer());
  }));
  const compressed = zipSync(files);
  saveDownload(new Blob([new Uint8Array(compressed).buffer], { type: "application/zip" }), "Che-z-Bizzie-Press-Kit.zip");
}