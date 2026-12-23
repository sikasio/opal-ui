/** First stop for keyboard users: jumps past the navigation. */
export function SkipLink({ label = "Skip to content" }: { label?: string }) {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:rounded-full focus:bg-pill focus:px-4 focus:py-2 focus:button-sm focus:text-on-pill"
    >
      {label}
    </a>
  );
}
