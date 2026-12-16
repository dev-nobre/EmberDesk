const tones = {
  brand: "bg-brand text-on-brand",
  neutral: "bg-line text-fg",
};

const sizes = {
  sm: "size-[26px] text-[10px]",
  md: "size-[34px] text-[13px]",
};

const initialsOf = (name) =>
  name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

export default function Avatar({ name, tone = "neutral", size = "sm" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${tones[tone]} ${sizes[size]}`}
    >
      {initialsOf(name)}
    </span>
  );
}
