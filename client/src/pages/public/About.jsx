export default function About() {
  return (
    <div className="wh-container py-14">
      <div className="mx-auto max-w-3xl space-y-6">
        <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">About WorkshopHub</span>
        <h1 className="text-4xl font-extrabold text-slate-900">Discover. Host. Learn.</h1>
        <p className="text-base leading-relaxed text-slate-600">
          WorkshopHub is a full-stack technology workshop discovery and booking marketplace built with a focus on Bengaluru&apos;s vibrant engineering ecosystem and online developer events across India.
        </p>
        <div className="wh-card space-y-4 p-6">
          <h2 className="text-xl font-bold text-slate-900">Three Dedicated Portals</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li><strong>Attendee Portal:</strong> Discover workshops, book seats atomically, manage QR tickets, and join automated waitlists.</li>
            <li><strong>Host Portal:</strong> Publish workshops, manage seat capacity, view live occupancy analytics, and export participant rosters.</li>
            <li><strong>Admin Console:</strong> Moderate workshops, verify hosts, synchronize external community events, and monitor platform health.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
