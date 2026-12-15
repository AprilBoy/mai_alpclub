import type { ImgHTMLAttributes } from "react";

export const Link = "a";

export function Image({
  priority,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & {
  priority?: boolean;
  unoptimized?: boolean;
}) {
  delete props.unoptimized;
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={props.alt ?? ""} loading={priority ? "eager" : "lazy"} />;
}

export function useRouter() {
  let navigating = false;
  return {
    push(url: string) {
      navigating = true;
      window.location.assign(url);
    },
    refresh() {
      if (!navigating) window.location.reload();
    },
  };
}
