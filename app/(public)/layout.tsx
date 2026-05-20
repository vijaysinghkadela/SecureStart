import Link from "next/link";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-mta-red text-white">
        <nav className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            SECURESTART
          </Link>
          <span className="text-xs text-white/70">by Manglam Technical Agency</span>
        </nav>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        {children}
      </main>
      <footer className="text-center text-xs text-gray-500 py-4 border-t">
        Manglam Technical Agency | UDYAM-RJ-15-0094091 | &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
