"use client";

import { Toaster as Sonner, toast as sonner, type ExternalToast, type ToasterProps } from "sonner";
import { StatusMark } from "./status-mark";

/**
 * Opal toasts: dark pills that rise in. The tinted dot settles, then its icon
 * draws itself. An action is optional. Mount <OpalToaster /> once, then call toast.success(...) etc.
 */

const icons = {
  success: <StatusMark tone="success" />,
  error: <StatusMark tone="error" />,
  warning: <StatusMark tone="warning" />,
  info: <StatusMark tone="info" />,
  loading: <StatusMark tone="loading" />,
};

export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export interface OpalToasterProps extends Omit<ToasterProps, "position" | "dir" | "expand" | "visibleToasts" | "duration" | "gap"> {
  /** Where toasts appear. Default bottom-center. */
  position?: ToastPosition;
  /** Text direction. "auto" follows the page. Default auto. */
  dir?: "ltr" | "rtl" | "auto";
  /** List every toast instead of a collapsed stack. Default true. */
  expand?: boolean;
  /** How many toasts show at once. Default 4. */
  visibleToasts?: number;
  /** Milliseconds before a toast closes. Default 4000. */
  duration?: number;
  /** Space between toasts in px. Default 10. */
  gap?: number;
}

export function OpalToaster({
  position = "bottom-center",
  dir = "auto",
  expand = true,
  visibleToasts = 4,
  duration = 4000,
  gap = 10,
  ...props
}: OpalToasterProps) {
  return (
    <Sonner
      className="toaster group"
      position={position}
      dir={dir}
      expand={expand}
      visibleToasts={visibleToasts}
      duration={duration}
      gap={gap}
      icons={icons}
      toastOptions={{
        unstyled: true,
        classNames: {
          // Toasts size to their text; line them up with the side they sit on.
          toast:
            "pointer-events-auto !inset-x-0 flex w-max max-w-[min(440px,calc(100vw-36px))] items-center gap-2.5 rounded-full bg-pill py-2 ps-2 pe-2 text-on-pill shadow-[var(--op-shadow-pop)] font-sans group-data-[x-position=center]:mx-auto group-data-[x-position=left]:mr-auto group-data-[x-position=right]:ml-auto",
          content: "grid min-w-0 gap-0.5 pe-2",
          title: "truncate text-[13.5px] font-semibold",
          description: "truncate text-xs opacity-70",
          icon: "flex-none !m-0 !size-auto",
          // The spinner holds the icon slot only while loading, so the next icon takes its place.
          loader: "!static !transform-none data-[visible=false]:hidden",
          actionButton:
            "ms-1 h-[30px] flex-none rounded-full bg-white/14 px-3.5 text-[12.5px] font-semibold text-on-pill transition-colors duration-300 hover:bg-white/24 active:scale-[0.98]",
          cancelButton:
            "h-[30px] flex-none rounded-full px-3 text-[12.5px] font-medium text-on-pill/70 transition-colors duration-300 hover:text-on-pill",
        },
      }}
      {...props}
    />
  );
}

/** The sonner API, re-exported so apps import toasts from one place. */
export const toast = sonner;
export type { ExternalToast };
