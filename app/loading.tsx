import LoadingStatus from "@/app/components/LoadingStatus";

export default function Loading() {
  return (
    <LoadingStatus className="mx-auto max-w-2xl rounded-2xl border border-[#eae3d9] bg-white/70 text-muted">
      Loading RecipeShare...
    </LoadingStatus>
  );
}
