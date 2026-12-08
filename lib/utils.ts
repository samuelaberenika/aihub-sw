import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Join class names, with later Tailwind utilities winning over earlier ones.
 *
 * Components that take a `className` prop need this: without it, a caller's
 * `bg-teal` can end up in the class list beside the component's own `bg-plum`
 * and which one applies comes down to stylesheet order rather than intent.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
