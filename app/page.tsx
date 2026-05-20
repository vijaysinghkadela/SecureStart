import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-5xl font-bold text-mta-red mb-2">SECURESTART</h1>
      <p className="text-xl text-gray-600 mb-1">Cybersecurity for Small Businesses</p>
      <p className="text-sm text-gray-500 mb-8">by Manglam Technical Agency</p>

      <div className="flex gap-4">
        <Link
          href="/login"
          className="bg-mta-red text-white px-6 py-3 rounded-lg font-medium hover:bg-mta-red-dark transition-colors"
        >
          Sign In
        </Link>
        <Link
          href="/demo"
          className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:border-mta-red hover:text-mta-red transition-colors"
        >
          View Demo
        </Link>
      </div>

      <div className="mt-12 max-w-md text-xs text-gray-400 space-y-1">
        <p>Manglam Technical Agency</p>
        <p>UDYAM-RJ-15-0094091 | GST 18%</p>
      </div>
    </div>
  );
}
