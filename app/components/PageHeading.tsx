type PageHeadingProps = {
  id: string;
  title: string;
  eyebrow?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

export default function PageHeading({
  id,
  title,
  eyebrow,
  description,
  align = "left",
  className = "",
  titleClassName = "",
  descriptionClassName = "",
}: PageHeadingProps) {
  const alignment = align === "center" ? "text-center" : "";

  return (
    <header className={`${alignment} ${className}`.trim()}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </p>
      ) : null}
      <h1
        id={id}
        className={`text-4xl font-bold tracking-tight text-[#28251f] break-words ${titleClassName}`.trim()}
      >
        {title}
      </h1>
      {description ? (
        <p
          className={`mt-3 leading-7 text-muted ${descriptionClassName}`.trim()}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
