interface TimeSliderProps {
  year: number;
  onChange: (year: number) => void;
}

const SEASON_LABEL = ['Early Spring', 'Spring', 'Summer', 'Autumn', 'Winter'];

function growthStage(year: number): string {
  if (year === 0) return 'Bare land';
  if (year <= 2)  return 'Newly planted';
  if (year <= 5)  return 'Establishing';
  if (year <= 10) return 'Young forest';
  if (year <= 18) return 'Maturing food forest';
  return 'Established food forest';
}

export default function TimeSlider({ year, onChange }: TimeSliderProps) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-[420px] bg-black/60 backdrop-blur-sm rounded-xl px-6 py-4 text-white select-none">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-white/60 uppercase tracking-wider">Year</span>
        <span className="text-2xl font-bold tabular-nums">{year === 0 ? 'Day 0' : `Year ${year}`}</span>
        <span className="text-xs text-green-300 font-medium">{growthStage(year)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={25}
        step={1}
        value={year}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-green-400 cursor-pointer"
      />
      <div className="flex justify-between text-xs text-white/40 mt-1">
        <span>0</span>
        <span>5</span>
        <span>10</span>
        <span>15</span>
        <span>20</span>
        <span>25</span>
      </div>
    </div>
  );
}
