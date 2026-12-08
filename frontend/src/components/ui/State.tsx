import { Link } from "@/i18n/navigation";

export function Empty({ title, body, href, cta, icon, children }: {
  title: string; body?: string; href?: string; cta?: string; icon?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-5 py-20 text-center">
      {icon && <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-muted">{icon}</div>}
      <p className="display text-2xl md:text-3xl">{title}</p>
      {body && <p className="mt-4 max-w-md text-muted-foreground">{body}</p>}
      {href && cta && <Link href={href} className="btn mt-8">{cta}</Link>}
      {children}
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}><div className="skeleton aspect-[4/5]" /><div className="skeleton mt-3 h-4 w-2/3" /><div className="skeleton mt-2 h-4 w-1/3" /></div>
      ))}
    </div>
  );
}
