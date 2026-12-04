import { useEffect, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { ArrowLeft, ChevronRight, Coins, Crown, Hourglass, LibraryBig, Package, Repeat, ShieldCheck, ShoppingBag, Sparkles, Ticket } from "lucide-react-native";
import Screen from "../components/Screen";
import ThemeUnlockCelebration from "../components/ThemeUnlockCelebration";
import { Select, SearchField, Segmented } from "../components/controls";
import { Button, Disclosure, Link, PageHeader, Panel, ProgressBar, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import { MERCHANT_LEGACY_ENABLED } from "../web/Config/merchantLegacy.js";
import { shopPrice, merchantOptions, merchantBlocked, merchantErrors, newMerchantItem, compareShopItems, shopSectionItems, matchesShopCategory, permanentUpgradeProgress, withinShopBudget } from "../web/Utils/merchantShopPresentation.js";
import { needsBoundRarity, merchantCollectionCounts } from "../web/Utils/merchantSpecial.js";
import { merchantPurchasePrice } from "../web/Config/merchantBalance.js";
import { geoIncomeProgress, extraPackBound } from "../web/Utils/geoProgression.js";
import { getThemeTier } from "../web/Themes/ThemeRarity.js";
import { readShopThemeIds, saveShopThemeIds, getShopThemeQueue, SHOP_THEME_REWARDS_KEY } from "../web/Utils/packRewards.js";
import { PROGRESS_RESET_EVENT } from "../web/Utils/progressReset.js";
import { PACK_STATE_EVENT } from "../web/Utils/feedbackPreferences.js";
import useLoad from "../web/Hooks/UseLoad.js";
import usePacks from "../web/Hooks/usePacks.js";
import { GEO_POLICY } from "../web/Config/geoPolicy.js";
import { getShopItem } from "../web/Config/geoShop.js";
import { activeEffects, pricedShopItems } from "../web/Utils/geoEconomy.js";
import { validateCatalogue, regionalCatalogueMatches } from "../web/Utils/catalogueConsistency.js";
import { isBalancedConfig } from "../web/Config/balance.js";
import { restorationAmount, timedBoosterDurationMs } from "../web/Utils/geoShopEffects.js";
import { shopRecommendations } from "../web/Utils/shopRecommendations.js";
import { getShopGuide } from "../web/Utils/geoShopGuide.js";

const format = (n) => n.toLocaleString("en-GB");
const interval = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + "h " + m % 60 + "m" : m + "m"; };
const seconds = (n) => Math.floor(n / 60) + "m " + n % 60 + "s";
const uuid = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); });
const groups = [["all", "All items"], ["fortune", "Fortune"], ["restore", "Packs"], ["regeneration", "Regeneration"], ["geo", "Geo"]];
const groupIcons = { upgrade: Crown, fortune: Sparkles, restore: Package, regeneration: Hourglass, geo: Coins, collection: LibraryBig, guarantee: ShieldCheck, "special-pack": Package, exchange: Repeat, discount: Ticket, offers: Crown };
const errors = { ...merchantErrors, "price-changed": "The price changed. Review the new price and confirm again.", "insufficient-geo": "Not enough Geo.", "purchase-cooldown": "This item is still on cooldown.",
  "booster-active": "An item in this category is already active.", "insufficient-storage": "Not enough free pack slots.",
  "save-failed": "Could not save the transaction. No purchase or activation was committed.", "not-owned": "You do not own this item.", "max-level": "Already at maximum level." };

function valueText(item, value) {
  if (item.id === "storage") return value + " packs";
  if (item.id === "regeneration") return seconds(value);
  return (item.id === "merchants-privilege" ? "−" : "+") + value + "%";
}
function description(item, levels, cap = GEO_POLICY.maxPackGeo) {
  if (item.kind === "upgrade") {
    if (item.id === "storage") return "Increase maximum pack storage.";
    if (item.id === "regeneration") return "Reduce the time between regenerated packs.";
    if (item.id === "geo-magnet") return "Increase renewable pack Geo, subject to the per-pack cap.";
    return "Extend the duration of newly activated timed boosters.";
  }
  const e = item.effect;
  if (e.selection) return "2× weight for uncollected cards within the selected rarity · " + e.packs + " packs";
  if (e.weight) return e.weight + "× " + (e.target === "high" ? "Legendary and Mythic" : "Epic") + " rarity weights · " + e.packs + " packs";
  if (e.restore) return e.restore === "full" ? "Refill all empty pack slots." : "Restore " + e.restore + " pack(s).";
  if (e.speed) return e.speed + "× regeneration speed · " + interval(timedBoosterDurationMs("normal", item.id, levels));
  return e.income + "× renewable Geo · " + e.packs + " packs (" + cap + " Geo cap per pack)";
}
function reasonForActivation(item, progress, effects) {
  if (item.group === "restore" && !restorationAmount("normal", item.id, progress.availablePacks, progress.geo.levels)) return "Not enough free pack slots";
  if (effects[item.group]) return "Another booster in this category is active";
  return null;
}

function Toggle({ on, onChange, children }) {
  const { t } = useThemes();
  return <Pressable onPress={() => onChange(!on)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 }}>
    <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: t.accent, backgroundColor: on ? t.accent : "transparent", alignItems: "center", justifyContent: "center" }}>
      {on && <Txt style={{ color: t.buttonText === t.accent ? t.background : "#000", fontWeight: "900", lineHeight: 20, fontSize: 15 }}>✓</Txt>}</View>
    <Txt>{children}</Txt>
  </Pressable>;
}

export default function GeoShop() {
  const { t } = useThemes();
  const cards = useLoad("gacha/preview-cards.json");
  const rarity = useLoad("gacha/rarities.json");
  const regions = useLoad("gacha/themes.json");
  const ready = !cards.isLoading && !rarity.isLoading && !regions.isLoading && !cards.error && !rarity.error && !regions.error
    && isBalancedConfig(rarity.data) && validateCatalogue(cards.data, rarity.data) && regionalCatalogueMatches(cards.data, rarity.data, regions.data);
  const { progress, economy, purchaseItem, activateItem, storageError } = usePacks("normal", ready ? cards.data : [], ready ? regions.data : null);
  const [section, setSection] = useState("upgrades");
  const tab = section === "inventory" ? "inventory" : "shop";
  const [filter, setFilter] = useState("all");
  const [browsing, setBrowsing] = useState(false);
  const [affordable, setAffordable] = useState(false);
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(Date.now);
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(null);
  const [targets, setTargets] = useState({});
  const { library, getAvailability, equipTheme } = useThemes();
  const [shopThemeIds, setShopThemeIds] = useState(() => readShopThemeIds());
  const themeQueue = getShopThemeQueue(shopThemeIds, library, getAvailability, getThemeTier);
  function closeThemeReward() { const next = shopThemeIds.filter((id) => id !== themeQueue[0]?.id); saveShopThemeIds(next); setShopThemeIds(next); }
  useEffect(() => {
    const refresh = () => setShopThemeIds(readShopThemeIds());
    const storage = (e) => { if (e.key === SHOP_THEME_REWARDS_KEY || e.key === null) refresh(); };
    const replace = (e) => { if (e.detail?.reason === "replace" || e.detail?.mode === "normal") refresh(); };
    window.addEventListener("storage", storage); window.addEventListener(PROGRESS_RESET_EVENT, replace); window.addEventListener(PACK_STATE_EVENT, replace);
    return () => { window.removeEventListener("storage", storage); window.removeEventListener(PROGRESS_RESET_EVENT, replace); window.removeEventListener(PACK_STATE_EVENT, replace); };
  }, []);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const income = useMemo(() => ready ? geoIncomeProgress(cards.data, progress.collectedIds) : null, [ready, cards.data, progress.collectedIds]);
  const cap = income?.tier.maxPackGeo ?? GEO_POLICY.maxPackGeo;
  const advice = useMemo(() => ready ? shopRecommendations(progress, cards.data, regions.data, cap, MERCHANT_LEGACY_ENABLED) : null, [ready, progress, cards.data, regions.data, cap]);
  if (!economy) return <Screen><PageHeader title="Geo Shop" description="The Geo economy is not available yet." backTo="/packs" backLabel="Packs" /></Screen>;

  const geo = progress.geo;
  const effects = activeEffects("normal", geo, now);
  const items = pricedShopItems(GEO_POLICY);
  const expanded = MERCHANT_LEGACY_ENABLED;
  const context = { cards: ready ? cards.data : [], regionalData: ready ? regions.data : null };
  const availableGroups = expanded ? [...groups, ["collection", "Collection"], ["guarantee", "Guarantees"], ["special-pack", "Special packs"], ["exchange", "Card exchange"], ["discount", "Discounts"], ["offers", "Limited offers"]] : groups;
  const requestFor = (item) => ({ ...targets[item.id], ...(tab === "inventory" && geo.merchantTargets?.[item.id] ? { rarity: geo.merchantTargets[item.id] } : {}) });
  const setTarget = (id, fields) => { setPending(null); setMessage(null); setTargets((p) => ({ ...p, [id]: { ...p[id], ...fields } })); };
  const sectionItems = shopSectionItems(items, section, geo.inventory, message);
  const upgradeProgress = permanentUpgradeProgress(items, geo.levels);
  const ownedCount = items.filter((i) => i.kind === "consumable").reduce((s, i) => s + (geo.inventory[i.id] ?? 0), 0);
  const counts = affordable && expanded && tab === "shop" ? merchantCollectionCounts(progress, context.cards) : null;
  const showItems = section !== "items" || browsing || search.trim() !== "";
  const visible = showItems ? sectionItems.filter((item) =>
    item.name.toLocaleLowerCase("en-GB").includes(search.trim().toLocaleLowerCase("en-GB")) && matchesShopCategory(item, filter) &&
    (!affordable || tab === "inventory" || pending?.id === item.id || message?.id === item.id || withinShopBudget(item, geo, requestFor(item).rarity, expanded, counts, cap))
  ).sort(compareShopItems) : [];
  const clearTransaction = () => { setPending(null); setMessage(null); };
  function changeSection(id) { if (id === section) return; setSection(id); setFilter("all"); setBrowsing(false); setSearch(""); clearTransaction(); }
  function reviewRecommendation(rec) {
    const item = getShopItem(rec.id);
    if (!item || rec.active) return;
    setSection(rec.held ? "inventory" : rec.kind === "upgrade" ? "upgrades" : "items");
    setFilter("all"); setBrowsing(true); setSearch(item.name); setAffordable(false); clearTransaction();
    if (rec.region) setTargets((p) => ({ ...p, [rec.id]: { ...p[rec.id], regionId: rec.region.id } }));
  }
  const chooseCategory = (id) => { setFilter(id); setBrowsing(true); clearTransaction(); };
  const backToCategories = () => { setFilter("all"); setBrowsing(false); setSearch(""); clearTransaction(); };
  const migrationReady = ready && geo.legacyHistoryReward.credited !== null && geo.welcome?.dismissed === true;
  function complete() {
    if (!pending) return;
    const item = getShopItem(pending.id);
    if (!migrationReady || storageError || !item || (pending.action === "buy" && pending.price !== shopPrice(item, geo, pending.request.rarity, expanded, cap))) return;
    const action = pending.action === "buy" ? purchaseItem : activateItem;
    const result = action({ ...pending.request, ...(pending.action === "buy" ? { expectedPrice: pending.price } : {}), itemId: item.id, receipt: uuid() });
    if (result.ok && result.newThemes?.length) {
      const next = [...new Set([...shopThemeIds, ...result.newThemes.map((th) => th.id)])];
      saveShopThemeIds(next); setShopThemeIds(next);
    }
    setPending(null); setNow(Date.now());
    setMessage({ id: item.id, action: pending.action, ok: result.ok, achievements: result.achievements ?? [],
      text: result.ok ? (pending.action === "buy" ? "Purchased " : "Activated ") + item.name + "." + (result.card ? " Received " + result.card.name + (result.isNew ? " (new card)." : " (duplicate).") : "") : errors[result.reason] ?? "Action unavailable. Try again." });
  }
  const card = { gap: 8, padding: 12, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface };
  const activeCount = Object.values(effects).filter(Boolean).length + (geo.merchantCoupon ? 1 : 0);

  return <Screen>
    <PageHeader title="Geo Shop" icon={ShoppingBag} description="Spend your Normal Mode rewards on upgrades and blessings." backTo="/packs" backLabel="Packs" />
    <Panel style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Coins size={30} color={t.accent} />
      <View><Txt secondary style={{ fontSize: 13 }}>Available Geo</Txt><Txt style={{ fontSize: 24, fontWeight: "900", lineHeight: 30 }}>{format(geo.balance)} Geo</Txt></View>
    </Panel>
    <Segmented label="Shop sections" value={section} onChange={changeSection} items={[["upgrades", "Upgrades"], ["items", "Items"], ["inventory", "Inventory" + (ownedCount > 0 ? " (" + ownedCount + ")" : "")]]} />

    {advice && section !== "inventory" && <Panel>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Sparkles size={21} color={t.accent} />
        <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800", fontSize: 18 }}>Recommended for you</Txt><Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{advice.stage} · Suggested next purchases, not automatic spending</Txt></View></View>
      {advice.recommendations.length ? advice.recommendations.map((rec) => <View key={rec.id} style={card}>
        <Txt style={{ fontWeight: "800" }}>{rec.name}</Txt>
        <Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{rec.kind === "upgrade" ? "Permanent · Level " + (rec.level + 1) : rec.region ? "Regional targeting" : "Temporary booster"}</Txt>
        <Txt style={{ fontSize: 14, lineHeight: 20 }}>{rec.reason}</Txt>
        {rec.region && <Txt secondary style={{ fontSize: 13 }}>{rec.region.name} · {rec.region.total - rec.region.missing}/{rec.region.total} collected · {rec.region.eligible} missing Common–Epic</Txt>}
        <Txt style={{ fontWeight: "700" }}>{rec.active ? "Already active" : rec.held ? "Already in inventory" : format(rec.price) + " Geo" + (rec.needed ? " · Save " + format(rec.needed) + " more" : "")}</Txt>
        {!rec.active && <Button icon={ChevronRight} onPress={() => reviewRecommendation(rec)}>{rec.held ? "View in inventory" : "Review item"}</Button>}
      </View>) : <Txt secondary>No additional purchases recommended right now.</Txt>}
      <Disclosure title="New to the Shop?" nested><Txt secondary style={{ fontSize: 14 }}>Start with permanent upgrades. Storage helps when you are away, regeneration restores packs faster and Geo Magnet increases pack income. Consumables are temporary: buy them, then activate them in Inventory. Save targeted items until you have a clear collection goal. You never need to buy anything to complete the game.</Txt></Disclosure>
    </Panel>}

    {income && <Panel>
      <Txt style={{ fontWeight: "800", fontSize: 18 }}>Geo earning rate</Txt>
      <Txt><Txt style={{ fontWeight: "800" }}>{income.tier.scorePerGeo} points / Geo</Txt> · {(30 / income.tier.scorePerGeo).toFixed(2)}× starting conversion</Txt>
      <Txt secondary style={{ fontSize: 13 }}>{(income.collected / income.total * 100).toFixed(2)}% collection · Up to {cap} Geo per pack, including boosters.</Txt>
      {income.next ? <>
        <ProgressBar percent={Math.min(100, income.collected / Math.ceil(income.next.percent * income.total / 100) * 100)} />
        <Txt secondary style={{ fontSize: 13 }}>Next: {income.next.percent}% · {income.remaining} more unique cards · {income.tier.scorePerGeo} → {income.next.scorePerGeo} points / Geo</Txt>
      </> : <Txt secondary style={{ fontSize: 13 }}>Maximum collection income rate reached.</Txt>}
      <Txt secondary style={{ fontSize: 13 }}>Applies to newly generated packs. Extra-pack item prices may rise at income milestones to keep repeatable purchases from funding themselves.</Txt>
    </Panel>}

    <Disclosure title="Geo statistics & reward information">
      <View style={{ gap: 6 }}>
        <Txt>Lifetime earned: <Txt style={{ fontWeight: "800" }}>{format(geo.earned)}</Txt></Txt>
        <Txt>{expanded ? "Net Geo spent" : "Lifetime spent"}: <Txt style={{ fontWeight: "800" }}>{format(geo.spent)}</Txt></Txt>
        {expanded && geo.lastMerchantRefund && <Txt secondary style={{ fontSize: 13 }}>Latest automatic refund: {format(geo.lastMerchantRefund.amount)} Geo · {geo.lastMerchantRefund.items.map((id) => getShopItem(id)?.name ?? id).join(", ")} became unnecessary because you completed their target collection.</Txt>}
        <Txt secondary style={{ fontSize: 13 }}>Earn Geo from achievements and completed Normal packs. Endless Mode never earns Geo.</Txt>
        {geo.legacyHistoryReward.credited !== null && <Txt secondary style={{ fontSize: 13 }}>Historical packs credited: {geo.legacyHistoryReward.count} · {format(geo.legacyHistoryReward.credited)} Geo</Txt>}
      </View>
    </Disclosure>
    {!migrationReady && <Txt secondary>Checking saved rewards and catalogue. Purchases are unavailable until verification finishes.</Txt>}
    {storageError && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Unable to save progress. Check your storage or reload before trying again.</Txt>}
    <Disclosure title="About the Geo Shop">
      <View style={{ gap: 8 }}>
        <Txt secondary style={{ fontSize: 14 }}>Permanent upgrades apply as soon as purchased and stay with your Normal save. Consumables go into Inventory; activate them there when you are ready.</Txt>
        <Txt secondary style={{ fontSize: 14 }}>Fortune and Geo boosters affect newly opened packs, not cards already generated. Different booster categories can run together, but two in the same category cannot stack. Timed regeneration boosters continue while you are away.</Txt>
        <Txt secondary style={{ fontSize: 14 }}>Completed packs pay 1 Geo per {income?.tier.scorePerGeo ?? GEO_POLICY.scorePerGeo} score points before bonuses, rounded down and capped at {cap} Geo per pack. Achievements pay separately, once each. Endless progress is independent.</Txt>
        <Txt secondary style={{ fontSize: 14 }}>Expand “What does this do?” on any item for examples and restrictions, even if you cannot afford it.</Txt>
      </View>
    </Disclosure>
    <Disclosure title={"Active boosters · " + activeCount}>
      <View style={{ gap: 6 }}>
        {geo.merchantCoupon && <Txt>Merchant’s Coupon · next eligible purchase</Txt>}
        {geo.merchantPack && <Txt secondary>Temporary Fortune and collection effects pause for the special pack.</Txt>}
        {Object.values(effects).every((e) => !e) ? <Txt secondary>No active boosters.</Txt> : Object.entries(effects).filter(([, e]) => e).map(([group, e]) =>
          <Txt key={group}><Txt style={{ fontWeight: "800" }}>{getShopItem(e.id).name}</Txt> · {e.remaining !== undefined ? e.remaining + " packs left" : interval(Math.max(0, e.expiresAt - now)) + " left"}</Txt>)}
      </View>
    </Disclosure>

    {section === "upgrades" && <Panel>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt style={{ fontWeight: "800", fontSize: 18 }}>Permanent upgrades</Txt><Txt style={{ fontWeight: "800" }}>{upgradeProgress.current} / {upgradeProgress.total} levels</Txt></View>
      <ProgressBar percent={upgradeProgress.total ? upgradeProgress.current / upgradeProgress.total * 100 : 0} height={10} />
    </Panel>}

    <View style={{ gap: 8 }}>
      {expanded && <SearchField value={search} onChange={(v) => { setSearch(v); clearTransaction(); }} placeholder={section === "upgrades" ? "Search upgrades" : section === "inventory" ? "Search inventory" : "Search consumables"} />}
      {tab === "shop" && <Toggle on={affordable} onChange={(v) => { setAffordable(v); clearTransaction(); }}>Within my Geo budget</Toggle>}
      {affordable && tab === "shop" && <Txt secondary style={{ fontSize: 13 }}>Price filter only. Target eligibility, stock and cooldown restrictions still apply.</Txt>}
      {section === "items" && showItems && <Button icon={ArrowLeft} onPress={backToCategories}>Browse categories</Button>}
      {(section === "inventory" || (section === "items" && showItems)) && <Select label="Category" value={filter} onChange={chooseCategory} options={availableGroups.map(([id, label]) => ({ value: id, label }))} />}
    </View>

    {section === "items" && !showItems && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {availableGroups.map(([id, label]) => {
        const Icon = groupIcons[id] ?? ShoppingBag;
        const count = sectionItems.filter((item) => matchesShopCategory(item, id)).length;
        return <Pressable key={id} onPress={() => chooseCategory(id)} style={[card, { flexGrow: 1, flexBasis: "47%" }]}>
          <Icon size={25} color={t.accent} /><Txt style={{ fontWeight: "800" }}>{label}</Txt><Txt secondary style={{ fontSize: 13 }}>{count} items</Txt></Pressable>;
      })}
    </View>}

    {showItems && visible.map((item) => {
      const upgrade = item.kind === "upgrade", level = geo.levels[item.id] ?? 0;
      const request = requestFor(item);
      const options = expanded && (needsBoundRarity(item.id) || ["cartographers-map", "hunters-mark"].includes(item.id)) ? merchantOptions(item, progress, context.cards, context.regionalData, request.rarity, request.regionId) : null;
      const range = options?.rarities.map((r) => merchantPurchasePrice(item.id, r.value)).filter(Number.isFinite) ?? [];
      const price = shopPrice(item, geo, request.rarity, expanded, cap), maxed = upgrade && level === item.values.length - 1;
      const cooldown = GEO_POLICY.purchaseCooldownMs[item.id] ?? (item.cooldownDays ?? 0) * 86400000;
      const last = geo.lastPurchasedAt[item.id];
      const wait = last === undefined ? 0 : Math.max(0, last + cooldown - now);
      const extraBlock = expanded && newMerchantItem(item.id) ? merchantBlocked(item, progress, request, now, context, tab) : null;
      const blocked = tab === "inventory" ? ((geo.inventory[item.id] ?? 0) < 1 ? "No items remaining" : reasonForActivation(item, progress, effects) || extraBlock)
        : maxed ? "Maximum level" : wait > 0 ? "Restocks in " + interval(wait) : price == null ? "Select a rarity" : extraBlock || (geo.balance < price ? "Not enough Geo" : null);
      const Icon = groupIcons[upgrade ? "upgrade" : item.group] ?? Package;
      const guide = getShopGuide(item.id, geo.levels, income?.tier);
      const confirming = pending?.id === item.id;
      const priceChanged = confirming && pending.action === "buy" && pending.price !== price;
      const disabled = !migrationReady || storageError || !!blocked;
      return <Panel key={item.id} style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Icon size={27} color={t.accent} />
          <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800", fontSize: 18 }}>{item.name}</Txt><Txt secondary style={{ fontSize: 12, lineHeight: 16, textTransform: "capitalize" }}>{upgrade ? "Permanent upgrade" : item.rarity}</Txt></View></View>
        {upgrade ? <>
          <ProgressBar percent={level / (item.values.length - 1) * 100} />
          <Txt style={{ fontSize: 14 }}>Level {level}/{item.values.length - 1} · {valueText(item, item.values[level])}{!maxed ? " → " + valueText(item, item.values[level + 1]) : ""}</Txt>
        </> : <Txt style={{ fontSize: 14 }}>Owned: {format(geo.inventory[item.id] ?? 0)}{cooldown ? " · " + Math.round(cooldown / 86400000) + "-day stock" : ""}</Txt>}
        <Disclosure title="What does this do?" nested>
          <View style={{ gap: 6 }}>
            <Txt secondary style={{ fontSize: 14 }}>{expanded && newMerchantItem(item.id) ? guide.explanation : description(item, geo.levels, cap)}</Txt>
            {!(expanded && newMerchantItem(item.id)) && <Txt secondary style={{ fontSize: 14 }}>{guide.explanation}</Txt>}
            <Txt secondary style={{ fontSize: 14 }}><Txt style={{ fontWeight: "800", fontSize: 14 }}>Example:</Txt> {guide.example}</Txt>
            <Txt secondary style={{ fontSize: 14 }}>{guide.note}</Txt>
            {upgrade && <View style={{ gap: 4 }}>
              <Txt style={{ fontWeight: "800" }}>All upgrade levels</Txt>
              {item.values.slice(1).map((value, i) => <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                <Txt style={{ width: 44, fontSize: 14 }}>{i + 1}{level >= i + 1 ? " ✓" : ""}</Txt><Txt style={{ flex: 1, fontSize: 14 }}>{valueText(item, value)}</Txt><Txt style={{ fontSize: 14 }}>{format((item.prices ?? GEO_POLICY.prices[item.id])[i])} Geo</Txt></View>)}
            </View>}
          </View>
        </Disclosure>
        {options && <View style={{ gap: 8 }}>
          {needsBoundRarity(item.id) && (tab === "shop" ? <Select label="Target rarity" value={request.rarity ?? ""} onChange={(v) => setTarget(item.id, { rarity: v, cardId: undefined })}
            options={[{ value: "", label: "Choose rarity" }, ...options.rarities.map((r) => ({ value: r.value, label: `${r.label} · ${format(merchantPurchasePrice(item.id, r.value))} Geo${!r.eligible ? " (locked)" : ""}`, disabled: !r.eligible }))]} />
            : <Txt secondary>Purchased for: {options.bound}</Txt>)}
          {tab === "inventory" && (item.id === "cartographers-map" || item.id === "kings-seal") && <Select label="Region" value={request.regionId ?? ""} onChange={(v) => setTarget(item.id, { regionId: v, cardId: undefined })} options={[{ value: "", label: "Choose region" }, ...options.regions.map((r) => ({ value: r.id, label: r.name }))]} />}
          {tab === "inventory" && item.id === "hunters-mark" && <Select label="Category" value={request.category ?? ""} onChange={(v) => setTarget(item.id, { category: v })} options={[{ value: "", label: "Choose category" }, ...options.categories.map((c) => ({ value: c, label: c }))]} />}
          {tab === "inventory" && item.group === "exchange" && <Txt secondary>Recorded duplicates of this rarity: {options.duplicates}</Txt>}
          {tab === "inventory" && ["dream-nail", "purification", "kings-seal"].includes(item.id) && <Select label="Card" value={request.cardId ?? ""} onChange={(v) => setTarget(item.id, { cardId: v })} options={[{ value: "", label: "Choose card" }, ...options.choices.map((c) => ({ value: c.value, label: c.label }))]} />}
        </View>}
        <View style={{ gap: 8 }}>
          {tab === "shop" && price == null && range.length > 0 && <Txt><Txt style={{ fontWeight: "800" }}>{format(Math.min(...range))}–{format(Math.max(...range))} Geo</Txt> · Choose a rarity for exact price</Txt>}
          {tab === "shop" && !maxed && price != null && <Txt><Txt style={{ fontWeight: "800" }}>{format(price)} Geo</Txt>
            {cap > 15 && extraPackBound(item) > 0 && price > shopPrice(item, geo, request.rarity, expanded, 15) ? " · Income-adjusted price" : ""}
            {geo.balance < price ? " · " + format(price - geo.balance) + " Geo needed" : ""}</Txt>}
          {confirming ? <View style={[card, { borderColor: t.accent }]}>
            <Txt style={{ fontWeight: "800" }}>{pending.action === "buy" ? "Buy" : "Activate"} {item.name}?</Txt>
            <Txt secondary>{pending.action === "buy" ? format(pending.price) + " Geo" : "Use one item from your inventory."}</Txt>
            {priceChanged ? <Txt secondary>The price has changed. Cancel and review the new price.</Txt> : !!blocked && <Txt secondary>{blocked}</Txt>}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button disabled={disabled || priceChanged} onPress={complete} style={{ flex: 1 }}>Confirm</Button>
              <Button onPress={() => setPending(null)} style={{ flex: 1 }}>Cancel</Button>
            </View>
          </View> : <Button disabled={disabled || !!pending} onPress={() => { setMessage(null); setPending({ id: item.id, action: tab === "shop" ? "buy" : "activate", price: tab === "shop" ? price : null, request }); }}>
            {blocked ?? (tab === "shop" ? "Buy" : "Activate")}</Button>}
          {message?.id === item.id && <View accessibilityRole={message.ok ? undefined : "alert"} style={{ gap: 4 }}>
            <Txt style={{ color: message.ok ? "#4ade80" : "#ff8585" }}>{message.text}</Txt>
            {message.achievements?.map((a) => <Txt key={a.id} style={{ fontSize: 14 }}><Txt style={{ fontWeight: "800", fontSize: 14 }}>Achievement unlocked: {a.name}</Txt>
              {Number.isSafeInteger(a.geoEarned) && a.geoEarned > 0 ? <Txt style={{ fontWeight: "800", fontSize: 14 }}> · +{format(a.geoEarned)} Geo</Txt> : null}{a.themeId ? " · Theme unlocked!" : ""}</Txt>)}
          </View>}
        </View>
      </Panel>;
    })}
    {showItems && !visible.length && <Txt secondary>No items match your filters. {tab === "inventory" ? "Purchase consumables in Items." : ""}</Txt>}

    {migrationReady && themeQueue.length > 0 && <ThemeUnlockCelebration key={themeQueue[0].id} theme={themeQueue[0]} remaining={themeQueue.length} source="shop" equipTheme={equipTheme} onClose={closeThemeReward} />}
    <Txt secondary style={{ fontSize: 13 }}>Wallet, upgrades, inventory and active boosters are stored in your Normal Mode backup.</Txt>
    <Link to="/settings">Settings</Link>
  </Screen>;
}
