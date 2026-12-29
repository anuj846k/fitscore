import type { AppMessage } from "@/lib/app/bridge";

declare global {
  interface Window {
    /** Only there when the phone app shows the page. */
    ReactNativeWebView?: { postMessage: (text: string) => void };
  }
}

/** Tells the phone app something. When the app runs in a browser, this page is in a frame of it. */
export function sendToApp(message: AppMessage) {
  const text = JSON.stringify(message);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
  else window.parent.postMessage(text, "*");
}
