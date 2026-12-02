import {
  siBmw,
  siChevrolet,
  siFord,
  siHonda,
  siHyundai,
  siKia,
  siMazda,
  siMitsubishi,
  siNissan,
  siSkoda,
  siToyota,
  siVolkswagen,
} from "simple-icons";

const BRANDS = [
  siChevrolet,
  siKia,
  siHyundai,
  siToyota,
  siVolkswagen,
  siBmw,
  siSkoda,
  siNissan,
  siMazda,
  siMitsubishi,
  siHonda,
  siFord,
];

export function BrandsMarquee() {
  return (
    <section
      aria-label="Обслуживаемые марки автомобилей"
      className="border-y border-white/10 bg-[#151920]/60 py-8 overflow-hidden"
    >
      <div className="relative flex w-full overflow-hidden">
        <div className="animate-marquee flex min-w-max items-center gap-14 pr-14">
          {[...BRANDS, ...BRANDS].map((brand, index) => (
            <div
              key={`${brand.slug}-${index}`}
              className="flex h-10 items-center justify-center text-[#9AA4B2] opacity-75 transition-opacity hover:opacity-100"
              title={brand.title}
            >
              <svg
                role="img"
                aria-label={brand.title}
                viewBox="0 0 24 24"
                className="h-7 w-7 fill-current"
              >
                <path d={brand.path} />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
