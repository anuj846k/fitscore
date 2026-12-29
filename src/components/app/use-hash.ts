"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/** The part of the address after the page, with the settings from the phone app. Null on the server. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash, () => null);
