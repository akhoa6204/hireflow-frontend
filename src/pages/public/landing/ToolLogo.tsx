interface ToolLogoProps {
  src: string;
  size?: number;
}

/** Decorative logo next to a text label; the label carries the meaning. */
export function ToolLogo({ src, size = 22 }: ToolLogoProps) {
  return <img src={src} alt="" width={size} height={size} className="block shrink-0 object-contain" style={{ width: size, height: size }} />;
}
