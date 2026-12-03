"use client";

import { useSyncExternalStore } from "react";

// The clock is an external data source (like a table React reads from):
// subscribe() tells React when it changes, getSnapshot() returns the current value.
// The browser already ships the IANA time zone database, so it knows the
// visitor's zone (e.g. "Europe/Stockholm") without any server call.
function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getSnapshot = () => Math.floor(Date.now() / 1000); // whole seconds: stable between ticks
const getServerSnapshot = () => null; // no clock during server rendering

export function LocalClock() {
  const seconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (seconds === null) return <p className="text-6xl font-mono tabular-nums">--:--:--</p>;

  const now = new Date(seconds * 1000);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-6xl font-mono tabular-nums">{now.toLocaleTimeString("en-GB")}</p>
      <p className="text-zinc-500">
        {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        {" · "}
        {zone}
      </p>
    </div>
  );
}
