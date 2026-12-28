/** Why a page is not there: no internet, a problem on our side, or the phone closed it to save memory. */
export type PageProblem = "offline" | "unavailable" | "crashed";

export type WebPageProps = {
  /** The page of the website, for example "/app/coach#…". */
  path: string;
  title: string;
  onMessage?: (raw: unknown) => void;
  onProblem: (problem: PageProblem) => void;
};
