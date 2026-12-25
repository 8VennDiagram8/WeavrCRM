import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react'
import { useLogout } from '../auth/useLogout'
import { useStore } from '../data/store'

/** Shown inside the workspace while exploring the sandbox demo. */
export function DemoBanner() {
  const { resetDemo } = useStore()
  const exitDemo = useLogout()

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-volt/20 bg-volt/[0.07] px-4 py-2 text-[11.5px] text-ink2 sm:px-6">
      <Sparkles size={14} className="flex-none text-volt" />
      <span className="min-w-0">
        <strong className="font-bold text-volt-hi">Demo workspace</strong>
        <span className="hidden sm:inline"> · Sample data, saved only in this browser. Nothing syncs to your account.</span>
        <span className="sm:hidden"> · Local sample data only.</span>
      </span>
      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 font-semibold text-muted transition-colors hover:text-volt-hi"
        >
          <RotateCcw size={12} /> Reset demo
        </button>
        <button
          type="button"
          onClick={() => { void exitDemo() }}
          className="inline-flex items-center gap-1.5 rounded-[7px] border border-volt/30 bg-volt/10 px-2.5 py-1 font-semibold text-volt-hi transition-colors hover:border-volt hover:bg-volt/20"
        >
          Sign in <ArrowRight size={12} />
        </button>
      </div>
    </div>
  )
}
