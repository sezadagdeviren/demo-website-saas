import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function TemplateCardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="aspect-[4/5] bg-zinc-100 animate-pulse rounded-[1.5rem] lg:rounded-[2.5rem]" />
      <div className="px-2 lg:px-4 space-y-3">
        <div className="h-8 bg-zinc-100 animate-pulse rounded-lg w-3/4" />
        <div className="h-4 bg-zinc-50 animate-pulse rounded-lg w-full" />
        <div className="h-4 bg-zinc-50 animate-pulse rounded-lg w-2/3" />
        <div className="pt-4 flex gap-3">
          <div className="h-11 lg:h-12 flex-1 bg-zinc-100 animate-pulse rounded-full" />
          <div className="h-11 lg:h-12 w-11 lg:w-12 bg-zinc-50 animate-pulse rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function TemplatesGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-16 lg:gap-y-24">
      {Array.from({ length: 4 }).map((_, index) => (
        <TemplateCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
            <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="h-8 bg-gray-200 rounded animate-pulse w-16 mb-2" />
            <div className="h-3 bg-gray-200 rounded animate-pulse w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
