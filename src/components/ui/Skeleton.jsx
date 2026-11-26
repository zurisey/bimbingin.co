export function SkeletonBox({ className = "" }) {
  return <div className={`skeleton-box rounded-xl ${className}`} aria-hidden="true" />;
}

export function MentorCardSkeleton() {
  return (
    <div className="mentor-card" aria-hidden="true">
      <div className="mentor-card__main">
        <div className="skeleton-box w-16 h-16 rounded-full shrink-0" />
        <div className="flex-1 space-y-2.5">
          <SkeletonBox className="h-5 w-3/4 rounded-full" />
          <SkeletonBox className="h-3.5 w-1/2 rounded-full" />
          <SkeletonBox className="h-5 w-24 rounded-full" />
          <SkeletonBox className="h-4 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function MentorGridSkeleton({ count = 6 }) {
  return (
    <div className="mentor-grid animate-fade-in">
      {Array.from({ length: count }).map((_, i) => (
        <MentorCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="view--app animate-fade-in">
      <div className="stats-row">
        <div className="stat-card">
          <SkeletonBox className="h-3.5 w-28 ml-auto rounded-full" />
          <div className="flex items-center justify-between mt-3">
            <SkeletonBox className="w-8 h-8 rounded-full" />
            <SkeletonBox className="h-9 w-16 rounded-xl" />
          </div>
        </div>
        <div className="stat-card">
          <SkeletonBox className="h-3.5 w-28 ml-auto rounded-full" />
          <div className="flex items-center justify-between mt-3">
            <SkeletonBox className="w-8 h-8 rounded-full" />
            <SkeletonBox className="h-8 w-24 rounded-xl" />
          </div>
        </div>
      </div>

      <SkeletonBox className="h-14 w-full rounded-[18px] mb-6" />
      <MentorGridSkeleton count={3} />
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div className="history-stack animate-fade-in">
      {[1, 2, 3].map((i) => (
        <div key={i} className="history-card">
          <div className="flex items-center gap-4 sm:gap-6 flex-1 w-full">
            <div className="skeleton-box w-20 h-20 md:w-24 md:h-24 rounded-full shrink-0" />
            <div className="flex-1 space-y-2.5">
              <SkeletonBox className="h-6 w-48 rounded-full" />
              <SkeletonBox className="h-4 w-36 rounded-full" />
              <SkeletonBox className="h-4 w-56 rounded-full" />
            </div>
          </div>
          <SkeletonBox className="h-10 w-full md:w-44 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="view--chat animate-fade-in">
      <div className="flex-1 flex flex-col md:flex-row gap-4 min-h-[60vh]">
        <div className="hidden md:flex w-72 bg-bimbingin-card border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-3.5 flex-col gap-3 shrink-0">
          <SkeletonBox className="h-6 w-36 rounded-full" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 p-2">
              <div className="skeleton-box w-9 h-9 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5">
                <SkeletonBox className="h-3.5 w-28 rounded-full" />
                <SkeletonBox className="h-3 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex-1 flex flex-col justify-between bg-bimbingin-card/80 border-[1.5px] border-bimbingin-dark/20 rounded-[18px] p-4 min-h-[58vh]">
          <div className="space-y-4 py-2">
            <SkeletonBox className="h-14 w-3/4 max-w-sm rounded-[18px]" />
            <SkeletonBox className="h-12 w-2/3 max-w-xs ml-auto rounded-[18px]" />
            <SkeletonBox className="h-16 w-4/5 max-w-md rounded-[18px]" />
          </div>
          <div className="flex items-center gap-2 mt-4">
            <SkeletonBox className="h-12 flex-1 rounded-full" />
            <div className="skeleton-box w-12 h-12 rounded-full shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="view--app animate-fade-in">
      <div className="profile-container">
        <div className="skeleton-box w-32 h-32 md:w-36 md:h-36 rounded-full" />
        <div className="profile-details-card space-y-3">
          <SkeletonBox className="h-7 w-48 rounded-full" />
          <SkeletonBox className="h-4 w-64 rounded-full" />
          <SkeletonBox className="h-4 w-44 rounded-full" />
          <SkeletonBox className="h-4 w-52 rounded-full" />
        </div>
        <div className="flex flex-col gap-3 w-full max-w-sm mx-auto">
          <SkeletonBox className="h-12 w-full rounded-full" />
          <SkeletonBox className="h-12 w-full rounded-full" />
          <SkeletonBox className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="view--app animate-fade-in">
      <div className="admin-tabs-row">
        <SkeletonBox className="h-11 w-52 rounded-full" />
        <SkeletonBox className="h-11 w-52 rounded-full" />
        <SkeletonBox className="h-10 w-full sm:w-72 sm:ml-auto rounded-full" />
      </div>
      <MentorGridSkeleton count={6} />
    </div>
  );
}

export function PageSuspenseFallback() {
  return (
    <div className="min-h-[65vh] w-full flex flex-col items-center justify-center p-6 animate-fade-in">
      <img
        src="/images/logo.png"
        alt="bimbingin.co"
        className="w-12 h-12 object-contain mb-4 opacity-90 animate-pulse-soft"
      />
      <div className="w-9 h-9 border-[3px] border-bimbingin-card border-t-bimbingin-dark rounded-full animate-spin-calm mb-3" />
      <p className="text-xs font-bold text-bimbingin-muted tracking-wide">Menyiapkan halaman...</p>
    </div>
  );
}
