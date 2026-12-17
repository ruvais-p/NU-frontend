import Image from "next/image";

const benefits = [
  {
    title: "Multi-Point Inspection",
    description: "Every car thoroughly checked by trained technicians.",
    image: "Certified_Auto_Inspection_Service.webp",
  },
  {
    title: "Warranty Assured",
    description: "Drive away with peace of mind and genuine coverage.",
    image: "Car_Warranty_Protection_Illustration.webp",
  },
  {
    title: "Best Value",
    description: "Fair valuation, transparent pricing and easy finance.",
    image: "Car_Appraisal_Checklist_Illustration.webp",
  },
  {
    title: "Easy Exchange",
    description: "Upgrade your current car hassle-free.",
    image: "Ca_Exchange_Celebration.webp",
  },
];

export function NuBenefits() {
  return (
    <section id="nu-benefits" className="bg-light-surface border-b border-light-outline-variant">
      <div className="mx-auto max-w-7xl px-gutter-lg py-10 text-center md:py-section">
        <h2 className="pb-6 font-headline text-headline-lg-mobile text-light-on-surface md:pb-10 md:text-headline-lg" data-design-text-token="headline-lg">NU Benefits</h2>
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 min-[560px]:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({title, description, image}) => (
            <article key={title} className="flex min-w-0 flex-col items-center">
              <Image
                src={`/assets/images/${image}`}
                alt=""
                width={1536}
                height={1024}
                sizes="(min-width: 1024px) min(288px, calc(25vw - 30px)), (min-width: 560px) min(288px, calc(50vw - 36px)), min(256px, calc(100vw - 48px))"
                className="h-auto w-full max-w-64 rounded-md min-[560px]:max-w-72"
              />
              <h3 className="pt-3 font-headline text-title-lg text-light-on-surface md:pt-4">{title}</h3>
              <p className="pt-2 max-w-[30ch] text-balance font-body text-body-lg text-light-on-surface-variant">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
