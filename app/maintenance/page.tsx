import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "QuadWear - Under maintenance",
  description: "QuadWear is getting ready. Check back soon.",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-16">
      <Image
        src="/quadwear-logo.png"
        alt="QuadWear"
        width={380}
        height={256}
        priority
        className="mb-8 h-32 w-auto object-contain sm:h-40"
      />
      <div className="card-sticker w-full max-w-xl p-8 text-center md:p-10">
        <h1 className="mb-4 text-4xl font-bold text-black md:text-5xl">
          We&rsquo;re getting ready
        </h1>
        <p className="mb-2 text-lg text-gray-700">
          QuadWear is currently under maintenance while we finish building the
          store.
        </p>
        <p className="mb-8 text-lg text-gray-700">Check back soon!</p>
        <a
          href="https://www.instagram.com/quadwear_clothing?igsh=aWF2OWlrOTNkamo2"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-block"
        >
          Follow us on Instagram
        </a>
      </div>
    </div>
  );
}
