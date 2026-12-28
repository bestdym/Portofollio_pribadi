import type { ReactNode } from 'react';
import { siteProfile } from '../../config/siteProfile';
import type { ExperienceItem } from '../../data/experienceData';
import { PixelIcon } from '../motion/PixelIcon';

/** Tiga produk yang dikerjakan, sebagai tumpukan tiket */
function Tickets() {
  const tickets = [
    { name: 'SUMU', about: 'Business union platform', look: 'bg-pixel-blue text-white', turn: '-rotate-3' },
    { name: 'HUWA', about: 'Muslim super app', look: 'bg-pixel-yellow text-pixel-ink', turn: 'rotate-2 translate-x-3' },
    { name: 'Zendo', about: 'Ride-hailing service', look: 'bg-pixel-ink text-white', turn: '-rotate-1' },
  ];
  return (
    <div className="w-[250px] md:w-[300px] space-y-1.5">
      {tickets.map(({ name, about, look, turn }) => (
        <div key={name} className={`ticket flex h-[72px] md:h-[84px] ${look} ${turn}`}>
          <div className="w-14 shrink-0 grid place-items-center border-r-4 border-dotted border-current/50">
            <PixelIcon name="bolt" size={3} />
          </div>
          <div className="pl-4 flex flex-col justify-center">
            <p className="text-2xl md:text-[1.75rem] font-black leading-none">{name}</p>
            <p className="mt-1.5 text-xs md:text-sm font-semibold leading-none">{about}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Kartu pegawai dengan tali gantungan */
function Badge({ item }: { item: ExperienceItem }) {
  return (
    <div className="w-[210px] md:w-[236px]">
      <div className="mx-auto w-7 h-20 bg-pixel-blue" />
      <div className="mx-auto -mt-1 w-12 h-4 bg-pixel-ink" />
      <div className="pixel-frame">
        <p className="bg-pixel-blue px-4 py-3 text-sm font-extrabold leading-tight text-white">
          {item.organization}
        </p>
        <div className="px-4 pt-4 pb-5">
          <div className="w-fit bg-tint-blue px-3 pt-3">
            <PixelIcon name="person" size={7} />
          </div>
          <p className="mt-3 text-lg font-black leading-tight text-pixel-ink">{siteProfile.name}</p>
          <p className="text-sm font-semibold text-neutral-600">{item.role}</p>
          <div aria-hidden="true" className="barcode mt-4 h-7" />
        </div>
      </div>
    </div>
  );
}

/** Buku catatan kuliah */
function Notebook({ item }: { item: ExperienceItem }) {
  return (
    <div className="relative w-[210px] md:w-[240px] h-[270px] md:h-[304px] bg-pixel-blue pl-9 shadow-[8px_8px_0_#14181F]">
      <div aria-hidden="true" className="absolute left-0 inset-y-0 w-6 bg-pixel-ink/25" />
      <div aria-hidden="true" className="absolute -left-3 inset-y-5 flex flex-col justify-between">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="block w-7 h-2 bg-pixel-ink" />
        ))}
      </div>
      <div className="absolute top-10 left-12 right-5 bg-white px-3.5 py-4 text-pixel-ink">
        <p className="text-lg md:text-xl font-black leading-tight">Informatics Engineering</p>
        <p className="mt-3 border-b-2 border-tint-blue pb-1 text-xs font-semibold leading-snug">
          {siteProfile.name}
        </p>
        <p className="mt-2 border-b-2 border-tint-blue pb-1 text-xs font-semibold leading-snug">
          {item.organization}
        </p>
      </div>
      <div className="absolute bottom-6 right-5">
        <PixelIcon name="code" size={6} />
      </div>
    </div>
  );
}

/** Monitor lab yang menampilkan SILAB */
function Monitor() {
  const rows = [
    ['Lab system', 'online'],
    ['Network', 'connected'],
    ['CCTV', 'recording'],
  ];
  return (
    <div className="w-[262px] md:w-[316px]">
      <div className="bg-pixel-ink p-3.5 md:p-4">
        <div className="scanlines bg-pixel-blue px-4 py-4 md:px-5 md:py-5 text-white">
          <p className="text-3xl md:text-4xl font-black leading-none">SILAB</p>
          <dl className="mt-4 space-y-1.5 text-sm font-semibold">
            {rows.map(([name, state]) => (
              <div key={name} className="flex justify-between">
                <dt>{name}</dt>
                <dd className="text-pixel-yellow">{state}</dd>
              </div>
            ))}
          </dl>
          <span aria-hidden="true" className="led mt-4 block w-3 h-5 bg-white" />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <span className="w-2.5 h-2.5 bg-neutral-500" />
          <span className="led w-2.5 h-2.5 bg-pixel-yellow" />
        </div>
      </div>
      <div className="mx-auto w-20 h-6 bg-[#2A3140]" />
      <div className="mx-auto w-36 h-3 bg-pixel-ink" />
    </div>
  );
}

/** Switch jaringan dari jurusan TJKT */
function NetworkSwitch() {
  const cables = ['#2B59FF', '', '#FFC42E', '#2B59FF', '', '#FFFFFF', '', '#2B59FF'];
  return (
    <div className="w-[262px] md:w-[330px]">
      <div className="bg-pixel-ink px-4 pt-4 pb-3 text-white">
        <div className="flex items-center justify-between">
          <p className="text-lg font-black leading-none">TJKT</p>
          <p className="text-xs font-semibold text-neutral-300">SMKN 2 Pengasih</p>
        </div>
        <div className="mt-4 grid grid-cols-8 gap-1.5">
          {cables.map((cable, i) => (
            <div key={i}>
              <span
                className={`block w-full h-1.5 ${cable ? 'led bg-pixel-yellow' : 'bg-neutral-600'}`}
                style={{ animationDelay: `${i * -0.37}s` }}
              />
              <span className="mt-1.5 block aspect-square bg-[#2A3140] border-2 border-neutral-500" />
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="px-4 grid grid-cols-8 gap-1.5">
        {cables.map((cable, i) => (
          <span
            key={i}
            className="mx-auto -mt-6 block w-2.5"
            style={{ background: cable || 'transparent', height: 62 + ((i * 29) % 44) }}
          />
        ))}
      </div>
    </div>
  );
}

const ARTIFACTS: Record<string, (item: ExperienceItem) => ReactNode> = {
  'exp-2026-prod': () => <Tickets />,
  'exp-2025-wesclic': (item) => <Badge item={item} />,
  'exp-2026-umby': (item) => <Notebook item={item} />,
  'exp-2024-uny': () => <Monitor />,
  'exp-2025-smk': () => <NetworkSwitch />,
};

/** Benda yang mewakili satu pengalaman. Item baru tanpa benda khusus memakai kartu pegawai. */
export function Artifact({ item }: { item: ExperienceItem }) {
  return ARTIFACTS[item.id]?.(item) ?? <Badge item={item} />;
}
