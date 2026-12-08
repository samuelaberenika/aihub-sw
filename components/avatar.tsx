/**
 * The picture on the account, or the first letter of the name if there is none.
 *
 * A profile picture here is a data URL out of localStorage, so it is rendered with
 * a plain `img`: the image optimiser has nothing to do with an inline data URL, and
 * running it through one only adds a request and a failure mode.
 */
export function Avatar({
  src,
  name,
  size = 36,
  className,
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data URL, nothing to optimise
      <img
        src={src}
        alt=""
        style={style}
        className={
          className ??
          "shrink-0 rounded-full object-cover outline outline-1 -outline-offset-1 outline-black/10"
        }
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={style}
      className={
        className ??
        "flex shrink-0 items-center justify-center rounded-full bg-action text-sm font-semibold text-white"
      }
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
