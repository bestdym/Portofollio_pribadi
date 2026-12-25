export function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div data-keepout className="w-fit mb-12 md:mb-16">
      <h2 className="font-display font-extrabold font-stretch-expanded text-4xl md:text-6xl leading-none tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-4 max-w-xl text-base md:text-lg leading-relaxed text-neutral-200">
        {description}
      </p>
    </div>
  );
}
