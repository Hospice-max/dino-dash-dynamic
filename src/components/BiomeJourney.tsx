import { BIOMES, POINTS_PER_BIOME } from "@/game/biomes";
import type { Translations } from "@/lib/i18n";

interface BiomeJourneyProps {
  score: number;
  biomeIndex: number;
  t: Translations;
}

export default function BiomeJourney({ score, biomeIndex, t }: BiomeJourneyProps) {
  const activeBiome = BIOMES[biomeIndex];
  const isFinal = biomeIndex >= BIOMES.length - 1;
  const startOfCurrent = biomeIndex * POINTS_PER_BIOME;
  const segmentProgress = isFinal
    ? 100
    : Math.max(0, Math.min(100, ((score - startOfCurrent) / POINTS_PER_BIOME) * 100));
  const remaining = Math.max(0, Math.ceil((biomeIndex + 1) * POINTS_PER_BIOME - score));

  return (
    <section aria-label={t.biomesHeading} className="w-full max-w-5xl space-y-2.5 px-1">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-foreground truncate">{t.biomes[activeBiome.id]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            {biomeIndex + 1}/{BIOMES.length}
          </span>
        </div>
        <span className="font-mono tabular-nums whitespace-nowrap">
          {isFinal ? t.finalBiome : `${t.nextBiome} · ${remaining} ${t.pts}`}
        </span>
      </div>

      <div className="grid grid-cols-10 gap-1.5" role="list">
        {BIOMES.map((biome, idx) => {
          const unlocked = idx < biomeIndex;
          const active = idx === biomeIndex;
          const fillPct = unlocked ? 100 : active ? segmentProgress : 0;
          const title = `${idx + 1}. ${t.biomes[biome.id]} (${idx * POINTS_PER_BIOME} ${t.pts})`;

          return (
            <div
              key={biome.id}
              role="listitem"
              title={title}
              aria-label={title}
              className="group relative h-2 overflow-hidden rounded-full bg-secondary/90"
            >
              <div
                className="h-full transition-transform duration-150 ease-out origin-left"
                style={{
                  backgroundColor: biome.accent,
                  transform: `scaleX(${fillPct / 100})`,
                  opacity: unlocked ? 0.9 : active ? 1 : 0,
                }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
