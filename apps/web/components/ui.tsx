'use client'

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-xl bg-white/[0.07] ${className}`}
    />
  )
}

export function CardSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-[132px] w-full" />
      ))}
    </div>
  )
}

export function ErrorNote({ msg }: { msg: string }) {
  return (
    <p
      role="alert"
      className="rounded-xl bg-rose-glow/10 px-4 py-3 text-sm text-rose-200 shadow-[inset_0_0_0_1px_rgb(255_92_122/0.25)]"
    >
      {msg}
    </p>
  )
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
}

/** Primary pill CTA with nested trailing icon circle. */
export function PrimaryButton({ children, loading, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`press flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full bg-gradient-to-b from-iris-400 to-iris-600 px-6 py-3 text-[15px] font-semibold text-white shadow-lg shadow-iris-600/30 disabled:opacity-50 ${
        props.className ?? ''
      }`}
    >
      {loading && (
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      {children}
    </button>
  )
}

export function GhostButton({ children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={props.disabled || props.loading}
      className={`press glass flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-100 disabled:opacity-50 ${
        props.className ?? ''
      }`}
    >
      {children}
    </button>
  )
}

/** Section heading: small mint tick + title. No eyebrow spam. */
export function SectionHead({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-[15px] font-semibold tracking-tight text-zinc-100">
      {children}
    </h2>
  )
}
