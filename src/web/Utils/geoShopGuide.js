import { MERCHANT_ITEMS } from "../Config/merchantLegacy.js";
import { applyMerchantRarityUpgrade } from "./merchantRolls.js";
import { getShopItem } from "../Config/geoShop.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";
import { BALANCE_WEIGHTS } from "../Config/balance.js";
import { applyFortune, packCapacity, regenerationMs, timedBoosterDurationMs } from "./geoShopEffects.js";

const time = ms => {
  const seconds = Math.round(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && hours + "h", minutes && minutes + "m", seconds % 60 && seconds % 60 + "s"].filter(Boolean).join(" ") || "0s";
};
const percent = n => (n * 100).toLocaleString("en-GB", {maximumFractionDigits: 3}) + "%";

const extras={
    "collectors-instinct":["Permanently increases missing-card selection weight within each rarity.","One owned and one missing card: at maximum level the missing card has a 55.56% selection chance instead of 50%.","Ordinary selection weight caps: 2.5× for Common–Epic and 2× for Legendary–Mythic. Cartographer’s Map has a separate same-rarity precision chance."],
    "scholars-wisdom":["Increase Geo from newly earned non-shop achievements.","At maximum level a 200 Geo achievement pays 250 Geo.","Already credited rewards and shop achievements are unaffected."],
    "merchants-privilege":["Reduce eligible ordinary consumable prices.","At maximum level a 200 Geo eligible item costs 180 Geo.","Premium items are excluded. Coupons do not stack."],
    "royal-reserves":["Chance to retain an ordinary booster charge.","At maximum level an eligible charge has a 15% retention chance.","Only one extra charge per activation; no premium or Geo booster retention."],
    "fortunes-legacy":["Permanently increase Legendary and Mythic rarity weights.","At maximum level the weights are multiplied by 1.15.","Temporary Fortune bonuses replace a smaller permanent bonus rather than multiplying it."],
    "hallownest-compass":["Double Hallownest card selection weight for three packs.","One Hallownest and one Pharloom card of the same rarity: Hallownest weight 2 versus Pharloom weight 1.","Does not guarantee a new card. Combined selection caps apply."],
    "pharloom-compass":["Double Pharloom card selection weight for three packs.","One card from each game in a rarity: Pharloom weight 2 versus Hallownest weight 1.","Does not change rarity odds. Combined selection caps apply."],
    "cartographers-map":["For three packs, double the ordinary selection weight of missing cards in your chosen region. Common–Epic rolls also have a 25% precision chance to select a missing regional card of that rarity.","If a Rare slot rolls and your region has a missing Rare card, the 25% precision opportunity chooses from those missing Rare cards; otherwise normal weighted selection applies.","Does not change rarity odds or guarantee a new card. Legendary/Mythic have no precision chance and retain the 2× combined weight cap. Already collected cards receive no Map boost."],
    "hunters-mark":["Choose a category and double its card selection weight for three packs.","Target bosses to weight boss cards more heavily within each rarity.","Does not increase the rarity weight. Combined selection caps apply."],
    "forgotten-memory":["Guarantees a missing card when an eligible Common–Epic slot is available.","A rolled Common duplicate can be replaced with a missing Common.","If no eligible slot rolls, the ordinary pack is committed and the blessing stays active. No free rerolls. Refunded if every Common–Epic card is collected before the effect is used."],
    "void-heart":["Guarantees a missing card of the rarity selected at purchase.","Buy for Rare and the special pack contains at least one missing Rare.","Cannot target Mythic; Legendary requires advanced completion. Target cannot change after purchase. Automatically refunded if the targeted rarity is completed before use."],
    "overflowing-vessel":["Your next pack contains ten cards instead of eight.","Two additional cards in the next pack, with the usual rarity algorithm.","One special pack effect at a time; temporary Fortune and collection effects pause."],
    "kings-tribute":["Guarantee an Epic-or-higher card in the next pack.","If the pack contains no Epic or higher, replace one slot with an Epic.","May be a duplicate; temporary Fortune and collection effects pause."],
    "pale-kings-treasure":["Guarantee a Legendary-or-higher card in the next pack.","If no Legendary or Mythic rolls, replace one slot with a Legendary.","No guaranteed unique card; shared premium cooldown applies."],
    "dream-gate":["Open one extra pack without consuming stored stock.","Even with zero stored packs, one free pack can be opened.","Does not add stored packs; other temporary Fortune and collection effects pause."],
    "dream-nail":["Reroll one recorded duplicate within its rarity.","Trade a Common duplicate for a different Common card.","May still be a duplicate. Original collection cards are never spent."],
    "purification":["Reroll one duplicate with twice the weight for missing cards.","A missing candidate has weight 2 compared with an owned candidate of weight 1.","May still produce a duplicate. Rarity-specific prices and restrictions apply."],
    "essence-of-memory":["Trade five recorded duplicates for a missing card of the same rarity.","Five recorded Rare duplicates produce one missing Rare.","Mythic use is restricted to the final card. No historical copies are invented. Refunded if the targeted rarity is completed before use."],
    "kings-seal":["Select a missing card from a region at the purchased rarity.","Choose an eligible region, then a missing Common card if the seal was bought for Common.","Cannot target Mythic; premium restrictions apply. Refunded if the purchased rarity becomes complete."],
    "merchants-coupon":["Activate a 25% discount for one eligible purchase.","An eligible 200 Geo compass costs 150 Geo.","Only eligible ordinary items up to 250 Geo; no stacking or premium discounts."],
    "eternal-treasure":["Guarantee the final missing Mythic card.","Available only at 1081/1082 collected with 12/13 Mythics.","Costs 20,000 Geo and shares the 30-day premium cooldown. If the final Mythic is obtained naturally before use, the purchase is refunded."]
  };

// Display-only examples derived from the actual effect definitions.
export function getShopGuide(id, levels = {}, income = GEO_POLICY) {
  const item = getShopItem(id)??MERCHANT_ITEMS.find(i=>i.id===id);
  if (!item) return null;
  const level = levels[id] ?? 0;
  const next = Math.min(level + 1, (item.values?.length ?? 1) - 1);
  if (id === "storage") return {
    explanation: "Permanently increases the number of unopened packs you can store. It does not immediately refill the new slot.",
    example: "At level " + next + ", you can store " + item.values[next] + " packs instead of the original " + item.values[0] + ".",
    note: "Regeneration stops when storage is full."
  };
  if (id === "regeneration") return {
    explanation: "Permanently reduces the base waiting time for a new pack. Timed speed boosters multiply this improved rate.",
    example: "At level " + next + ", a pack regenerates in " + time(item.values[next] * 1000) + " instead of " + time(item.values[0] * 1000) + ".",
    note: "Existing partial regeneration work is preserved."
  };
  if (id === "geo-magnet") {
    const base = 8;
    return {
      explanation: "Permanently multiplies Geo earned from newly generated, fully revealed packs, not achievement rewards.",
      example: "A pack scoring " + base * income.scorePerGeo + " gives " + base + " Geo before bonuses. At level " + next + ", it gives " + Math.min(income.maxPackGeo, Math.floor(base * (100 + item.values[next]) / 100)) + " Geo without another booster.",
      note: "Rewards round down; small bonuses may not increase every payout. The final reward is capped at " + income.maxPackGeo + " Geo per pack."
    };
  }
  if (id === "duration") return {
    explanation: "Permanently extends newly activated timed regeneration boosters without increasing their price.",
    example: "Rapid Regeneration normally lasts " + time(timedBoosterDurationMs("normal", "rapid-regeneration")) + ". At level " + next + ", it lasts " + time(timedBoosterDurationMs("normal", "rapid-regeneration", {duration: next})) + ".",
    note: "Does not extend active boosters or change pack-based charges. Maximum duration bonus: +" + item.values.at(-1) + "%."
  };
  if(extras[id]){const [explanation,example,note]=extras[id];return {explanation,example,note};}
  const e = item.effect;
  if (e.weight) {
    const rates = Object.entries(BALANCE_WEIGHTS).map(([id, weight]) => ({id, weight, probability: weight / 10000}));
    const boosted = id==="radiant-fortune"?applyMerchantRarityUpgrade(rates,{},id):applyFortune("normal", rates, item.id);
    const targets = e.target === "high" ? ["legendary", "mythic"] : ["epic"];
    const example = targets.map(target => target[0].toUpperCase() + target.slice(1) + " " + percent(rates.find(r => r.id === target).probability) + " → " + percent(boosted.find(r => r.id === target).probability)).join("; ");
    return {
      explanation: "Multiplies " + (e.target === "high" ? "Legendary and Mythic" : "Epic") + " rarity weights by " + e.weight + "× for the next " + e.packs + " newly opened pack(s).",
      example: "Starting drop rates per card: " + example + ".",
      note: "All rarity weights are normalised to 100%. Actual rates depend on collection progress; no rare card is guaranteed."
    };
  }
  if (e.selection) return {
    explanation: "Within the selected rarity, uncollected cards receive " + e.selection + "× selection weight for the next " + e.packs + " newly opened packs.",
    example: "If a rarity has one owned and one unowned card, the chance of choosing the unowned card changes from 50% to " + percent(e.selection / (1 + e.selection)) + ".",
    note: "Does not change rarity odds or guarantee a new card. Ownership is evaluated at pack generation."
  };
  if (e.restore) {
    const capacity = packCapacity("normal", levels);
    const before = e.restore === "full" ? 1 : capacity - e.restore;
    return {
      explanation: e.restore === "full" ? "Immediately fills every empty pack slot." : "Immediately restores " + e.restore + " pack(s).",
      example: "With your " + capacity + "-pack capacity, " + before + "/" + capacity + " becomes " + capacity + "/" + capacity + ".",
      note: e.restore === "full" ? "Requires at least one empty slot." : "Requires " + e.restore + " free slot(s); the item cannot be partially used."
    };
  }
  if (e.speed) return {
    explanation: "Temporarily multiplies your regeneration speed by " + e.speed + "×. The timer runs in real time, including while the app is closed.",
    example: "Your " + time(regenerationMs("normal", levels)) + " base interval becomes " + time(regenerationMs("normal", levels) / e.speed) + " while active, for " + time(id==="divine-hourglass"?e.minutes*60000*(1+(levels.duration??0)/10):timedBoosterDurationMs("normal", id, levels)) + ".",
    note: "No extra packs accumulate when storage is full. Only one timed regeneration booster can be active."
  };
  if (e.income) {
    const base = 6;
    return {
      explanation: "Multiplies renewable pack Geo by " + e.income + "× for the next " + e.packs + " newly opened packs.",
      example: "Without Geo Magnet, a " + base * income.scorePerGeo + "-point pack pays " + base + " Geo normally or " + Math.min(income.maxPackGeo, Math.floor(base * e.income)) + " Geo with this booster.",
      note: "The " + income.maxPackGeo + " Geo cap still applies. Achievement rewards are unchanged. Purchases restock individually after seven days."
    };
  }
  return null;
}
