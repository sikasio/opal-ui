import { BellRinging, PhosphorLogo, Waveform, Package } from "@phosphor-icons/react/dist/ssr";

/** Small marks for the libraries under "Built with". Official logos where we have them, a matching icon otherwise. */
export function LibraryLogo({ name, className = "size-5" }: { name: string; className?: string }) {
  switch (name) {
    case "Tailwind CSS":
      return (
        <svg viewBox="0 0 54 33" className={className} aria-hidden>
          <path fill="#38bdf8" fillRule="evenodd" d="M27 0c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.054.513 3.522 2.004 5.147 3.653C30.744 13.09 33.808 16.2 40.5 16.2c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C36.756 3.11 33.692 0 27 0zM13.5 16.2C6.3 16.2 1.8 19.8 0 27c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C17.244 29.29 20.308 32.4 27 32.4c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.513-3.522-2.004-5.147-3.653C23.256 19.31 20.192 16.2 13.5 16.2z" clipRule="evenodd" />
        </svg>
      );
    case "shadcn/ui":
      return (
        <svg viewBox="0 0 256 256" className={className} aria-hidden>
          <path fill="none" stroke="currentColor" strokeWidth="25" strokeLinecap="round" d="M208 128l-80 80M192 40L40 192" />
        </svg>
      );
    case "Phosphor Icons":
      return <PhosphorLogo className={className} weight="fill" aria-hidden />;
    case "Motion":
      return <Waveform className={className} weight="bold" aria-hidden />;
    case "Sonner":
      return <BellRinging className={className} weight="fill" aria-hidden />;
    default:
      return <Package className={className} weight="duotone" aria-hidden />;
  }
}
