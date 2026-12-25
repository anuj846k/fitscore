"use client";

import { useState } from "react";
import { caption, shareLinks, type Shared } from "@/lib/share";

type Props = {
  shared: Shared;
  url: string;
  /** The score card image, made on request. */
  makeFile: () => Promise<File>;
  onShare: () => Promise<void>;
  onStatus: (text: string) => void;
};

const pill =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-on-accent px-4 text-sm font-semibold text-accent transition-opacity hover:opacity-85";

/**
 * One button per network. Web links can only carry text and a link (the link's preview shows
 * the score card). Instagram has no web link for posting, so it gets the image and caption
 * through the phone's share sheet, or as a download plus copied caption on a computer.
 */
export function SocialShare({ shared, url, makeFile, onShare, onStatus }: Props) {
  const [manualCopy, setManualCopy] = useState("");
  const text = caption(shared, url);
  const links = shareLinks(shared, url);

  async function copy(what: string, done: string) {
    setManualCopy("");
    try {
      await navigator.clipboard.writeText(what);
      onStatus(done);
    } catch {
      setManualCopy(what);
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
      try {
        await navigator.clipboard.writeText(text);
        onStatus("Image downloaded and caption copied.");
      } catch {
        onStatus("Image downloaded. Select the caption below to copy it.");
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      onStatus("The image could not be made on this browser. Try another browser.");
    }
  }

  const networks: [string, string][] = [
    ["X", links.x],
    ["Facebook", links.facebook],
    ["LinkedIn", links.linkedin],
    ["Threads", links.threads],
    ["Telegram", links.telegram],
  ];

  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-2">
        {typeof navigator.share === "function" && (
          <button type="button" onClick={onShare} className={`${pill} col-span-2 min-h-12`}>
            Share my FitScore
          </button>
        )}
        <button type="button" onClick={() => copy(url, "Link copied.")} className={pill}>
          Copy link
        </button>
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={pill}>
          WhatsApp
        </a>
      </div>
      {manualCopy && (
        <div role="alert" className="mt-3 rounded-xl bg-black/10 p-3 text-sm">
          Select and copy this text
          <p className="mt-1 font-bold select-all [overflow-wrap:anywhere]">{manualCopy}</p>
        </div>
      )}
      <details className="mt-1">
        <summary className="cursor-pointer py-3 text-center text-sm font-bold">More ways to share</summary>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={instagram} className={pill}>Instagram</button>
          {networks.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={pill}>
              {name}
            </a>
          ))}
        </div>
        <p className="mt-3 rounded-xl bg-on-accent/10 p-3 text-sm select-all [overflow-wrap:anywhere]">{text}</p>
        <button type="button" onClick={() => copy(text, "Caption copied.")} className="min-h-11 w-full cursor-pointer font-semibold underline underline-offset-4">
          Copy caption
        </button>
      </details>
    </div>
  );
}
