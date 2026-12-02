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
      id="brands"
      aria-label="Обслуживаемые марки автомобилей"
      className="overflow-hidden border-b border-[#111315]/10 bg-[#EDEBE6] py-10"
    >
      <div className="relative flex w-full overflow-hidden">
        <div className="animate-marquee flex min-w-max items-center gap-16 pr-16">
          {[...BRANDS, ...BRANDS].map((brand, index) => (
            <div
              key={`${brand.slug}-${index}`}
              className="group flex flex-col items-center gap-3 text-[#4F545C] transition-colors hover:text-[#111315]"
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
              <span className="h-[1.5px] w-16 bg-[#111315]/35 transition-colors group-hover:bg-[#A89060]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
