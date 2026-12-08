import { GridSkeleton } from "@/components/ui/State";

export default function Loading() {
  return (
    <div className="wrap pt-12">
      <div className="skeleton mb-10 h-14 w-56" />
      <GridSkeleton />
    </div>
  );
}
