function Loading() {
  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Sidebar Skeleton */}
      <aside className="hidden md:flex w-72 shrink-0 bg-sage-bubble border-r border-outline-variant flex-col justify-between p-4">
        <div className="flex flex-col gap-5">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4"
                >
                  <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
                </svg>
              </div>
              <span className="font-headline text-title-lg text-primary">
                TALK
              </span>
            </div>

            <div className="w-8 h-8 rounded-full bg-surface-container-high animate-pulse" />
          </div>

          {/* Search */}
          <div className="h-10 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center px-3 gap-3">
            <div className="w-4 h-4 rounded-full bg-surface-container-high animate-pulse" />
            <div className="w-28 h-3 rounded-full bg-surface-container-high animate-pulse" />
          </div>

          {/* Contacts */}
          <div className="flex flex-col gap-2" aria-hidden="true">
            <div className="px-2 pb-1">
              <div className="w-20 h-3 rounded-full bg-surface-container-high animate-pulse" />
            </div>

            {[
              ["w-24", "w-32", "bg-sage-bubble"],
              ["w-28", "w-28", "bg-peach-bubble"],
              ["w-20", "w-36", "bg-surface-container-high"],
              ["w-24", "w-28", "bg-surface-container-high"],
            ].map((item, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-2 rounded-lg ${
                  index === 0 ? "bg-surface-container" : ""
                }`}
              >
                <div
                  className={`w-10 h-10 shrink-0 rounded-full ${item[2]} animate-pulse`}
                />

                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`h-3 ${item[0]} rounded-full bg-surface-container-highest animate-pulse`}
                    />
                    <div className="w-8 h-2.5 rounded-full bg-surface-container-high animate-pulse" />
                  </div>

                  <div
                    className={`h-2.5 ${item[1]} rounded-full bg-surface-container-high animate-pulse`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Skeleton */}
        <div className="pt-3 border-t border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-surface-container-high animate-pulse" />
            <div className="w-24 h-3 rounded-full bg-surface-container-high animate-pulse" />
          </div>
          <div className="w-5 h-5 rounded-full bg-surface-container-high animate-pulse" />
        </div>
      </aside>

      {/* Main Loading */}
      <main className="flex-1 min-w-0 min-h-screen flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-sm flex flex-col items-center text-center gap-5">
          {/* Spinner */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg
              className="w-14 h-14 animate-spin"
              viewBox="0 0 80 80"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="currentColor"
                className="text-outline-variant"
                strokeWidth="4"
              />

              <path
                d="M40 6 A34 34 0 0 1 74 40"
                stroke="currentColor"
                className="text-primary"
                strokeWidth="4"
                strokeLinecap="round"
              />

              <path
                d="M74 40 A34 34 0 0 1 64 64"
                stroke="currentColor"
                className="text-accent"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
              </svg>
            </div>
          </div>

          {/* Loading Text */}
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-on-surface">
              Gathering your conversations
            </h1>

            <p className="font-body text-body-sm text-on-surface-variant">
              Syncing your messages and contacts.
            </p>
          </div>

          {/* Progress */}
          <div className="w-full flex flex-col gap-2">
            <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
              <div className="w-2/3 h-full rounded-full bg-primary animate-pulse" />
            </div>

            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-outline">
                Connecting to TALK
              </span>

              <span className="font-mono text-mono-sm text-accent-text">
                Please wait
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Loading;
