"use client";

import { caption, shareLinks, type Shared } from "@/lib/share";

type Props = {
  shared: Shared;
  url: string;
  /** The score card image, made on request. */
  makeFile: () => Promise<File>;
  onStatus: (text: string) => void;
};

const pill =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-on-accent px-4 text-sm font-semibold text-accent transition-opacity hover:opacity-85";

/**
 * One button per network. Web links can only carry text and a link (the link's preview shows
 * the score card). Instagram has no web link for posting, so it gets the image and caption
 * through the phone's share sheet, or as a download plus copied caption on a computer.
 */
export function SocialShare({ shared, url, makeFile, onStatus }: Props) {
  const text = caption(shared, url);
  const links = shareLinks(shared, url);

  async function copy(what: string, done: string) {
    try {
      await navigator.clipboard.writeText(what);
      onStatus(done);
    } catch {
      onStatus("Copying is blocked in this browser. Select the text and copy it by hand.");
    }
  }

  async function instagram() {
    try {
      const file = await makeFile();
      // Phones list Instagram in the share sheet; computers do not, so they get a download.
      const phone = window.matchMedia("(pointer: coarse)").matches;
      if (phone && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return onStatus("");
      }
      const href = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = href;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(href);
      await navigator.clipboard.writeText(text).catch(() => undefined);
      onStatus("Image saved and caption copied. Open Instagram, add the image and paste the caption.");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      onStatus("The image could not be made on this browser. Try another browser.");
    }
  }

  const networks: [string, string][] = [
    ["X", links.x],
    ["WhatsApp", links.whatsapp],
    ["Facebook", links.facebook],
    ["LinkedIn", links.linkedin],
    ["Threads", links.threads],
    ["Telegram", links.telegram],
  ];

  return (
    <div className="mt-5">
      <p className="font-semibold">Post it</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={instagram} className={pill}>
          Instagram
        </button>
        {networks.map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={pill}>
            {name}
          </a>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-on-accent/10 p-3 text-sm [overflow-wrap:anywhere]">{text}</p>
      <div className="mt-2 flex flex-wrap gap-x-4">
        <button type="button" onClick={() => copy(text, "Caption copied.")} className="min-h-11 cursor-pointer font-semibold underline underline-offset-4">
          Copy the caption
        </button>
        <button type="button" onClick={() => copy(url, "Link copied.")} className="min-h-11 cursor-pointer font-semibold underline underline-offset-4">
          Copy the link
        </button>
      </div>
    </div>
  );
}
