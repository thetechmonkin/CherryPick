
const ConnectionCard = () => {
    return (
        <article className="card group w-full max-w-sm overflow-hidden rounded-3xl border border-primary/15 bg-base-100 shadow-xl shadow-base-content/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/15">
            <figure className="relative h-80 overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80"
                    alt="Taylor Morgan"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
                <div className="badge badge-lg absolute right-4 top-4 border border-white/30 bg-black/30 font-medium text-white backdrop-blur-md">
                    Woman
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3 py-1 text-xs font-medium backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.65)]" />
                        Open to connect
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">Taylor Morgan <span className="font-medium text-white/80">26</span></h2>
                    <p className="mt-1 text-sm text-white/75">Product designer</p>
                </div>
            </figure>

            <div className="card-body gap-5 bg-gradient-to-b from-base-100 to-base-200/50 p-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-base-content/50">Skills & interests</h3>
                    <span className="badge badge-ghost badge-sm">03</span>
                </div>
                <div className="-mt-3 flex flex-wrap gap-2">
                    <span className="badge rounded-full border-primary/20 bg-primary/10 px-3 py-3 text-primary">UI/UX Design</span>
                    <span className="badge rounded-full border-secondary/20 bg-secondary/10 px-3 py-3 text-secondary">Figma</span>
                    <span className="badge rounded-full border-accent/20 bg-accent/10 px-3 py-3 text-accent">Illustration</span>
                </div>

                <div className="rounded-2xl border border-base-300/70 bg-base-100/80 p-4 shadow-sm">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-base-content/50">A little about me</h3>
                    <p className="text-sm leading-relaxed text-base-content/75">
                        Design enthusiast who loves creative projects, good coffee, and exploring new places.
                    </p>
                </div>

                <div className="flex items-center justify-between border-t border-base-300/70 pt-4">
                    <span className="text-xs font-medium text-base-content/50">CHERRYPICK COMMUNITY</span>
                    <span aria-hidden="true" className="text-lg text-primary transition-transform group-hover:translate-x-1">↗</span>
                </div>
            </div>
        </article>
    )
};

const Connections = () => {
    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Connections</h1>
                <p className="mt-2 text-base-content/60">Meet people in your community.</p>
            </div>
            <div className="flex flex-wrap gap-6">
                <ConnectionCard />
            </div>
        </section>
    )
}

export default Connections