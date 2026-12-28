import { useEffect, useRef } from "react";
import { SITE } from "~/lib/site";
import type { WebPageProps } from "./web-page-props";

/** The same page in a frame, for the app in a browser. That is only for development and tests. */
export function WebPage({ path, title, onMessage }: WebPageProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.origin === new URL(SITE).origin) onMessage?.(e.data);
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [onMessage]);
  return <iframe ref={frame} src={SITE + path} title={title} allow="camera; microphone; autoplay" style={{ flex: 1, border: 0, width: "100%", height: "100%" }} />;
}
