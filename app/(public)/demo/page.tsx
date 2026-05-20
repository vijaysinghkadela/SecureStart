import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="w-full max-w-2xl">
      <div className="bg-white rounded-xl shadow-lg border p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-mta-red">SECURESTART</h1>
          <p className="text-gray-500 mt-1">Demo Mode</p>
        </div>

        <p className="text-gray-700 text-center mb-8">
          Select a sample business to view a cybersecurity assessment dashboard.
          These are fictional scenarios for demonstration purposes.
        </p>

        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              name: "CarePlus Health Center",
              type: "Healthcare",
              posture: "red" as const,
              score: 72,
            },
            {
              name: "Bright Future Institute",
              type: "Education",
              posture: "amber" as const,
              score: 45,
            },
            {
              name: "Creative Solutions Agency",
              type: "Services",
              posture: "amber" as const,
              score: 35,
            },
          ].map((biz) => (
            <Link
              key={biz.name}
              href="/dashboard"
              className="block border rounded-xl p-5 hover:border-mta-red hover:shadow-md transition-all"
            >
              <div className="text-xs text-gray-500 mb-1">{biz.type}</div>
              <div className="font-semibold text-gray-900 mb-3">{biz.name}</div>
              <div className="flex items-center justify-between">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-bold text-white ${biz.posture === "red" ? "bg-red-600" : "bg-amber-500"}`}
                >
                  {biz.posture.toUpperCase()}
                </span>
                <span className="text-sm font-bold">{biz.score}/100</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="text-sm text-mta-red hover:underline font-medium"
          >
            Sign in for full access
          </Link>
        </div>
      </div>
    </div>
  );
}
