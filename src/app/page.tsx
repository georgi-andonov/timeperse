import { LocalClock } from "@/components/LocalClock";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-2xl font-semibold tracking-tight">TimePerse</h1>
      <LocalClock />
      <p className="text-sm text-zinc-500">
        World clock, time zone converter and meeting planner — coming soon.
      </p>
    </main>
  );
}
