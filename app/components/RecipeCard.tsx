export default function RecipeCard({
  name,
  description,
  category,
}: {
  name: string;
  description: string;
  category: string;
}) {
  return (
    <article className="h-full rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm transition-shadow hover:shadow-lg">
      <p className="mb-3 inline-flex rounded-full bg-[#f7eee7] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-dark">
        {category}
      </p>
      <h2 className="text-xl font-bold tracking-tight text-[#28251f]">
        {name}
      </h2>
      <p className="mt-3 break-words leading-7 text-muted">{description}</p>
    </article>
  );
}
