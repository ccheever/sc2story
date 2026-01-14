import { useMemo } from 'react';
import { Unit } from './Unit';
import { useGameStore } from '@/lib/game-state/store';

interface UnitManagerProps {
  gameTime: number;
}

export function UnitManager({ gameTime }: UnitManagerProps) {
  const units = useGameStore((state) => state.units);
  const selectedUnitId = useGameStore((state) => state.selectedUnitId);
  const selectUnit = useGameStore((state) => state.selectUnit);

  // Filter units that are alive at current game time
  const visibleUnits = useMemo(() => {
    return units.filter(
      (unit) => unit.birthTime <= gameTime && (unit.deathTime === null || unit.deathTime > gameTime)
    );
  }, [units, gameTime]);

  return (
    <group>
      {visibleUnits.map((unit) => (
        <Unit
          key={unit.id}
          unit={unit}
          isSelected={unit.id === selectedUnitId}
          onClick={() => selectUnit(unit.id)}
        />
      ))}
    </group>
  );
}
