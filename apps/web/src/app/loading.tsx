import {
  BarcodeLaserPreloader,
  ChaiRegisterPreloader,
  PaperGrainSkeleton,
} from "@dukaan/ui";

export default function GlobalLoading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-5 px-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ChaiRegisterPreloader label="LOADING" />
        <BarcodeLaserPreloader initials="DUKAAN" />
      </div>
      <div className="w-full">
        <PaperGrainSkeleton rows={3} />
      </div>
    </main>
  );
}
