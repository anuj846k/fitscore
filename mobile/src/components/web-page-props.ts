export type WebPageProps = {
  /** The page of the website, for example "/app/coach#…". */
  path: string;
  title: string;
  onMessage?: (raw: unknown) => void;
  /** Called when the page cannot be loaded, for example without internet. */
  onError?: () => void;
};
