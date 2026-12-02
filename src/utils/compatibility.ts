/**
 * TrueNest Compatibility Utility
 * Deterministic multi-dimensional compatibility calculation
 */

export interface CompatibilityBreakdown {
  overall: number;
  budget: number;
  location: number;
  sleepSchedule: number;
  cleanliness: number;
  social: number;
  smokingDrinking: number;
  cooking: number;
  petsGuests: number;
  moveIn: number;
}

export interface GenericResident {
  id?: string;
  name?: string;
  budget?: number;
  city?: string;
  locality?: string;
  moveInDate?: string;
  move_in_date?: string | null;
  lifestyle?: {
    sleepSchedule?: string;
    sleep_schedule?: string;
    cleanliness?: string;
    cooking?: string;
    smoking?: boolean;
    drinking?: boolean;
    pets?: boolean;
    guests?: boolean;
    parties?: boolean;
    noiseTolerance?: string;
    noise_tolerance?: string;
  } | null;
}

export function calculateCompatibility(
  user?: GenericResident | null,
  other?: GenericResident | null
): CompatibilityBreakdown {
  const budgetA = user?.budget ?? 20000;
  const budgetB = other?.budget ?? 20000;
  const maxB = Math.max(budgetA, budgetB, 1);
  const budgetDiff = Math.abs(budgetA - budgetB) / maxB;
  const budget = Math.max(0, Math.round(100 * (1 - budgetDiff / 0.4)));

  const cityA = (user?.city || 'Pune').trim().toLowerCase();
  const cityB = (other?.city || 'Pune').trim().toLowerCase();
  const locA = (user?.locality || '').trim().toLowerCase();
  const locB = (other?.locality || '').trim().toLowerCase();

  let location = 40;
  if (cityA && cityB && cityA === cityB) {
    location = 70;
    if (locA && locB && (locA.includes(locB) || locB.includes(locA))) {
      location = 100;
    }
  }

  const sleepA = user?.lifestyle?.sleepSchedule || user?.lifestyle?.sleep_schedule || 'Regular';
  const sleepB = other?.lifestyle?.sleepSchedule || other?.lifestyle?.sleep_schedule || 'Regular';
  const sleepSchedule = sleepA === sleepB ? 100 : 45;

  const cleanA = user?.lifestyle?.cleanliness || 'Moderate';
  const cleanB = other?.lifestyle?.cleanliness || 'Moderate';
  const cleanliness = cleanA === cleanB ? 100 : 50;

  const guestsA = user?.lifestyle?.guests ?? false;
  const guestsB = other?.lifestyle?.guests ?? false;
  const partiesA = user?.lifestyle?.parties ?? false;
  const partiesB = other?.lifestyle?.parties ?? false;
  let social = 50;
  if (guestsA === guestsB) social += 25;
  if (partiesA === partiesB) social += 25;

  const smokeA = user?.lifestyle?.smoking ?? false;
  const smokeB = other?.lifestyle?.smoking ?? false;
  const drinkA = user?.lifestyle?.drinking ?? false;
  const drinkB = other?.lifestyle?.drinking ?? false;
  let smokingDrinking = 50;
  if (smokeA === smokeB) smokingDrinking += 25;
  if (drinkA === drinkB) smokingDrinking += 25;

  const cookA = user?.lifestyle?.cooking || 'Regular';
  const cookB = other?.lifestyle?.cooking || 'Regular';
  const cooking = cookA === cookB ? 100 : 50;

  const petA = user?.lifestyle?.pets ?? false;
  const petB = other?.lifestyle?.pets ?? false;
  const petsGuests = petA === petB ? 100 : 40;

  const dateA = user?.moveInDate || user?.move_in_date;
  const dateB = other?.moveInDate || other?.move_in_date;
  let moveIn = 80;
  if (dateA && dateB) {
    const d1 = new Date(dateA).getTime();
    const d2 = new Date(dateB).getTime();
    if (!isNaN(d1) && !isNaN(d2)) {
      const daysDiff = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
      moveIn = daysDiff <= 30 ? 100 : daysDiff <= 60 ? 70 : 40;
    }
  }

  const overall = Math.round(
    budget * 0.20 +
      location * 0.15 +
      sleepSchedule * 0.15 +
      cleanliness * 0.15 +
      social * 0.10 +
      smokingDrinking * 0.10 +
      cooking * 0.05 +
      petsGuests * 0.05 +
      moveIn * 0.05
  );

  return {
    overall,
    budget,
    location,
    sleepSchedule,
    cleanliness,
    social,
    smokingDrinking,
    cooking,
    petsGuests,
    moveIn,
  };
}

export function getCompatibilityLabel(score: number): string {
  if (score >= 85) return 'Exceptional match';
  if (score >= 70) return 'High compatibility';
  if (score >= 55) return 'Good alignment';
  if (score >= 40) return 'Moderate match';
  return 'Low alignment';
}

export function getCompatibilityColor(score: number): string {
  if (score >= 75) return '#397A5B'; // Forest / Sage
  if (score >= 55) return '#243B35'; // Deep Forest Green
  if (score >= 40) return '#C47A55'; // Warm Terracotta
  return '#777C75'; // Muted neutral
}
