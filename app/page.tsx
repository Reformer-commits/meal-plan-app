"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type Meal = {
  meal: string;
  time: string;
  menu: string;
};

type DayPlan = {
  label: string;
  meals: Meal[];
};

type MealPlan = Record<string, DayPlan>;

const DEFAULT_MEAL_PLAN: MealPlan = {
  monday: {
    label: "Monday",
    meals: [
      { meal: "Breakfast", time: "8:00 AM", menu: "Chuda kadali chenna" },
      { meal: "Mid-Morning Snack", time: "10:30 AM", menu: "Boiled pears" },
      { meal: "Lunch", time: "12:30 PM", menu: "Ragi roti with dal" },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Chenna with strawberry",
      },
      { meal: "Dinner", time: "6:30 PM", menu: "Khichdi with curd" },
    ],
  },
  tuesday: {
    label: "Tuesday",
    meals: [
      {
        meal: "Breakfast",
        time: "8:00 AM",
        menu: "Oats porridge with banana and apple",
      },
      {
        meal: "Mid-Morning Snack",
        time: "10:30 AM",
        menu: "Sliced mango or seasonal fruit",
      },
      { meal: "Lunch", time: "12:30 PM", menu: "Pasta with vegetables" },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Chenna with blueberries",
      },
      { meal: "Dinner", time: "6:30 PM", menu: "Ragi porridge" },
    ],
  },
  wednesday: {
    label: "Wednesday (Egg Day)",
    meals: [
      {
        meal: "Breakfast",
        time: "8:00 AM",
        menu: "Scrambled egg with toast",
      },
      { meal: "Mid-Morning Snack", time: "10:30 AM", menu: "Boiled pears" },
      {
        meal: "Lunch",
        time: "12:30 PM",
        menu: "Khichdi with vegetables",
      },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Banana with chenna",
      },
      {
        meal: "Dinner",
        time: "6:30 PM",
        menu: "Ragi porridge with curd",
      },
    ],
  },
  thursday: {
    label: "Thursday",
    meals: [
      { meal: "Breakfast", time: "8:00 AM", menu: "Moong dal chilla" },
      {
        meal: "Mid-Morning Snack",
        time: "10:30 AM",
        menu: "Sliced strawberries",
      },
      {
        meal: "Lunch",
        time: "12:30 PM",
        menu: "Ragi roti with dal and vegetables",
      },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Chenna with pomegranate",
      },
      { meal: "Dinner", time: "6:30 PM", menu: "Khichdi with curd" },
    ],
  },
  friday: {
    label: "Friday (Egg Day)",
    meals: [
      {
        meal: "Breakfast",
        time: "8:00 AM",
        menu: "Boiled egg with suji upma",
      },
      {
        meal: "Mid-Morning Snack",
        time: "10:30 AM",
        menu: "Boiled pears with a sprinkle of cinnamon",
      },
      {
        meal: "Lunch",
        time: "12:30 PM",
        menu: "Pasta with paneer and vegetables",
      },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Banana with chenna",
      },
      { meal: "Dinner", time: "6:30 PM", menu: "Ragi porridge" },
    ],
  },
  saturday: {
    label: "Saturday",
    meals: [
      { meal: "Breakfast", time: "8:00 AM", menu: "Oats banana pancake" },
      { meal: "Mid-Morning Snack", time: "10:30 AM", menu: "Sliced apple" },
      {
        meal: "Lunch",
        time: "12:30 PM",
        menu: "Khichdi with curd and vegetables",
      },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Chenna with strawberry",
      },
      {
        meal: "Dinner",
        time: "6:30 PM",
        menu: "Ragi porridge with mashed banana",
      },
    ],
  },
  sunday: {
    label: "Sunday (Egg Day)",
    meals: [
      {
        meal: "Breakfast",
        time: "8:00 AM",
        menu: "Scrambled egg with oats porridge",
      },
      {
        meal: "Mid-Morning Snack",
        time: "10:30 AM",
        menu: "Mixed fruit bowl (banana, apple, pear)",
      },
      { meal: "Lunch", time: "12:30 PM", menu: "Ragi roti with dal" },
      {
        meal: "Afternoon Snack",
        time: "3:30 PM",
        menu: "Chenna with mango or seasonal fruit",
      },
      { meal: "Dinner", time: "6:30 PM", menu: "Khichdi with curd" },
    ],
  },
};

const GUIDELINES = [
  "Protein-rich and nutritious meals",
  "Fruits included daily",
  "Dinner is always khichdi or ragi porridge",
  "Eggs on Wednesday, Friday & Sunday",
];

function encodePlan(plan: MealPlan): string {
  try {
    const json = JSON.stringify(plan);
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return "";
  }
}

function decodePlan(hash: string): MealPlan | null {
  try {
    const json = decodeURIComponent(escape(atob(hash)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function MealPlanPage() {
  const [plan, setPlan] = useState<MealPlan>(DEFAULT_MEAL_PLAN);
  const [toast, setToast] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      const decoded = decodePlan(hash);
      if (decoded) {
        setPlan(decoded);
      }
    }
    setLoaded(true);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  const updateCell = useCallback(
    (dayKey: string, mealIdx: number, field: keyof Meal, value: string) => {
      setPlan((prev) => {
        const updated = { ...prev };
        const day = { ...updated[dayKey] };
        const meals = [...day.meals];
        meals[mealIdx] = { ...meals[mealIdx], [field]: value };
        day.meals = meals;
        updated[dayKey] = day;
        return updated;
      });
    },
    []
  );

  const handleShare = useCallback(() => {
    const encoded = encodePlan(plan);
    const url = `${window.location.origin}${window.location.pathname}#${encoded}`;
    window.location.hash = encoded;
    navigator.clipboard.writeText(url).then(() => {
      showToast("Link copied to clipboard!");
    }).catch(() => {
      showToast("URL updated — copy it from the address bar");
    });
  }, [plan, showToast]);

  const handleReset = useCallback(() => {
    setPlan(DEFAULT_MEAL_PLAN);
    window.location.hash = "";
    showToast("Reset to original meal plan");
  }, [showToast]);

  if (!loaded) return null;

  return (
    <div className="container">
      <header className="header">
        <h1>Kuda&apos;s Weekly Meal Plan</h1>
        <p>
          Protein-rich, fruit-filled, and nutritious meals for every day of the
          week. Click any cell to edit.
        </p>
      </header>

      <div className="guidelines">
        <h3>Guidelines</h3>
        <ul>
          {GUIDELINES.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>

      <div className="action-bar">
        <button className="btn btn-primary" onClick={handleShare}>
          Share Link
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          Reset to Original
        </button>
      </div>

      {Object.entries(plan).map(([dayKey, day]) => {
        const isEggDay = day.label.includes("Egg Day");
        return (
          <section key={dayKey} className="day-section">
            <div className="day-header">
              {day.label.replace(" (Egg Day)", "")}
              {isEggDay && <span className="special">(Egg Day)</span>}
            </div>
            <table className="meal-table">
              <thead>
                <tr>
                  <th style={{ width: "25%" }}>Meal</th>
                  <th style={{ width: "18%" }}>Time</th>
                  <th>Menu</th>
                </tr>
              </thead>
              <tbody>
                {day.meals.map((meal, idx) => (
                  <tr key={idx}>
                    <td className="meal-type">{meal.meal}</td>
                    <td className="time-cell">
                      <span
                        className="editable"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateCell(
                            dayKey,
                            idx,
                            "time",
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {meal.time}
                      </span>
                    </td>
                    <td>
                      <span
                        className="editable"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateCell(
                            dayKey,
                            idx,
                            "menu",
                            e.currentTarget.textContent || ""
                          )
                        }
                      >
                        {meal.menu}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
