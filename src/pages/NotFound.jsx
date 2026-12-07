import { Coffee, Mail } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#263B32] flex items-center justify-center p-5">
      <main className="w-full max-w-md text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#173B30] text-[#E9C99A]">
          <Coffee size={38} />
        </div>

        <p className="text-sm font-bold tracking-widest text-gray-500">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-sm text-gray-600">
          The store URL may be invalid, inactive, or outside its menu dates.
        </p>

        <a
          href="mailto:phquickserve@gmail.com?subject=Invalid%20Store%20URL"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#173B30] px-5 py-3 text-sm font-semibold text-white"
        >
          <Mail size={18} />
          Contact Admin
        </a>
      </main>
    </div>
  );
}
