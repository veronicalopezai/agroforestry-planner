import { AnimalType } from './AnimalControls';

const ANIMALS: { type: AnimalType; emoji: string; label: string; description: string }[] = [
  { type: 'fox',    emoji: '🦊', label: 'Fox',    description: '45cm · Quick' },
  { type: 'rabbit', emoji: '🐇', label: 'Rabbit', description: '22cm · Skimming' },
  { type: 'human',  emoji: '🧑‍🌾', label: 'Farmer', description: '1.65m · Walking' },
];

interface AnimalSelectorProps {
  animal: AnimalType;
  onChange: (a: AnimalType) => void;
}

export default function AnimalSelector({ animal, onChange }: AnimalSelectorProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex gap-2">
      {ANIMALS.map(a => (
        <button
          key={a.type}
          onClick={() => onChange(a.type)}
          className={`flex flex-col items-center px-4 py-2 rounded-lg text-white text-xs font-medium transition-all
            ${animal === a.type
              ? 'bg-green-600/90 shadow-lg scale-105'
              : 'bg-black/50 hover:bg-black/70'}`}
        >
          <span className="text-xl">{a.emoji}</span>
          <span>{a.label}</span>
          <span className="text-white/50 text-[10px]">{a.description}</span>
        </button>
      ))}
    </div>
  );
}
