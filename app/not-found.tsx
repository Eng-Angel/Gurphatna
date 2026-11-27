import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-night px-6 py-10 text-center">
      <img
        src="/room/night.webp"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-md"
      />
      <div className="absolute inset-0 bg-night/80" aria-hidden />

      <div className="relative z-10 w-full max-w-sm">
        <p className="text-5xl" aria-hidden>
          🚪
        </p>
        <h1 className="mt-4 font-title text-4xl text-paper">الصفحة دي مش موجودة</h1>
        <p className="mx-auto mt-3 max-w-xs font-poem text-lg leading-8 text-paper/65">
          يمكن الباب اتقفل، أو الرابط قديم… تعالي نرجع للغرفة.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-gradient-to-b from-[#e4b75f] to-[#b47d27] px-7 py-3 font-ui text-base text-[#241a2e] shadow-[0_14px_36px_-14px_rgba(196,146,58,.9)] transition active:scale-95"
        >
          ارجعي للغرفة 🤍
        </Link>
      </div>
    </main>
  );
}
