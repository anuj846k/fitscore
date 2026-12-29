import type { Metadata } from "next";

/** Pages that the phone app shows inside itself. They have no header, and search engines leave them out. */
export const metadata: Metadata = {
  title: "FitScore app",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return children;
}
