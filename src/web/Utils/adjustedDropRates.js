const REDUCTION = 0.5;
const MAX_BOOST = 3;
export const PROGRESSIVE_BOOST_CAPS = Object.freeze([1, 1.5, 2.5, 4, 6, 10, 10]);

// The release must explicitly opt into the new policy. Existing builds keep
// the fixed cap until the matching balanced catalogue is deployed.
function adjustedDropRates(cards, rarities, collectedIds, policy = "fixed") {
  const completedRarities = [];
  const collectedSet = new Set(collectedIds);

  for (const rarity of rarities) {
    const rarityCards = cards.filter((card) => card.rarity === rarity.id);

    const isCompleted =
      rarityCards.length > 0 &&
      rarityCards.every((card) => collectedSet.has(card.id));

    if (isCompleted) {
      completedRarities.push(rarity.id);
    }
  }

  let completedWeight = 0;
  let incompleteWeight = 0;

  for (const rarity of rarities) {
    if (completedRarities.includes(rarity.id)) {
      completedWeight += rarity.weight;
    } else {
      incompleteWeight += rarity.weight;
    }
  }

  const totalWeight = completedWeight + incompleteWeight;
  const removedWeight = completedWeight * REDUCTION;
  const maxBoost = policy === "progressive-v1"
    ? PROGRESSIVE_BOOST_CAPS[Math.min(completedRarities.length, 6)]
    : MAX_BOOST;
  const maxExtraWeight = incompleteWeight * (maxBoost - 1);
  const redistributedWeight = Math.min(removedWeight, maxExtraWeight);

  const completedMultiplier =
    completedWeight > 0 ? 1 - redistributedWeight / completedWeight : 1;

  const incompleteMultiplier =
    incompleteWeight > 0 ? 1 + redistributedWeight / incompleteWeight : 1;

  return rarities.map((rarity) => {
    const isCompleted = completedRarities.includes(rarity.id);
    const multiplier = isCompleted ? completedMultiplier : incompleteMultiplier;
    const adjustedWeight = rarity.weight * multiplier;

    return {
      ...rarity,
      originalWeight: rarity.weight,
      originalProbability: rarity.probability,
      weight: adjustedWeight,
      probability: totalWeight > 0 ? adjustedWeight / totalWeight : 0,
      isCompleted,
    };
  });
}

export default adjustedDropRates;
