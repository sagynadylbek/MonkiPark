import { Minus, Plus } from 'lucide-react';
import {
  BIRTHDAY_PRICING,
  formatEur,
  getTotalMealPortions,
  MAX_PORTIONS_PER_DISH,
  MEAL_DISHES,
  MealDishKey,
  MealQuantities,
} from '../utils/parkLogic';

interface MealQuantitySelectorProps {
  meals: MealQuantities;
  onChange: (nextMeals: MealQuantities) => void;
  testIdPrefix?: string;
}

export function MealQuantitySelector({
  meals,
  onChange,
  testIdPrefix = 'meal',
}: MealQuantitySelectorProps) {
  const totalPortions = getTotalMealPortions(meals);
  const mealSubtotal = totalPortions * BIRTHDAY_PRICING.warmMealPerChild;

  const updateDish = (dish: MealDishKey, delta: number) => {
    const nextValue = Math.max(0, Math.min(MAX_PORTIONS_PER_DISH, meals[dish] + delta));
    onChange({
      ...meals,
      [dish]: nextValue,
    });
  };

  return (
    <fieldset className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <legend className="text-xs font-semibold text-[#485E53]">
          Warmes Geburtstagsessen (frei wählbare Portionen)
        </legend>
        <span
          data-testid={`${testIdPrefix}-summary`}
          className="text-xs font-semibold text-[#144A33] tabular-nums"
        >
          {totalPortions > 0
            ? `${totalPortions} ${totalPortions === 1 ? 'Portion' : 'Portionen'} · +${formatEur(mealSubtotal)}`
            : `Optional · ${formatEur(BIRTHDAY_PRICING.warmMealPerChild)} / Portion`}
        </span>
      </div>

      <div className="divide-y divide-[#102A1E]/10 rounded-2xl border border-[#102A1E]/12 bg-[#FAFBF8] overflow-hidden">
        {MEAL_DISHES.map((dish) => {
          const count = meals[dish.id];
          return (
            <div
              key={dish.id}
              className="px-3.5 py-3 sm:px-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#102A1E] leading-snug">{dish.label}</p>
                <p className="text-xs text-[#485E53] tabular-nums">
                  {formatEur(BIRTHDAY_PRICING.warmMealPerChild)} pro Portion
                  {count > 0 ? ` · ${formatEur(count * BIRTHDAY_PRICING.warmMealPerChild)}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateDish(dish.id, -1)}
                  disabled={count <= 0}
                  aria-label={`${dish.label} verringern`}
                  data-testid={`${testIdPrefix}-dec-${dish.id}`}
                  className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span
                  data-testid={`${testIdPrefix}-count-${dish.id}`}
                  className="w-7 text-center font-display font-bold text-base text-[#102A1E] tabular-nums"
                >
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => updateDish(dish.id, 1)}
                  disabled={count >= MAX_PORTIONS_PER_DISH}
                  aria-label={`${dish.label} erhöhen`}
                  data-testid={`${testIdPrefix}-inc-${dish.id}`}
                  className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
