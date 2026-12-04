import { memo, useMemo } from "react";
import { View } from "react-native";
import { ChevronRight, Coins, Lock, Palette, Trophy } from "lucide-react-native";
import { useThemes } from "../theme/ThemeProvider";
import { ACHIEVEMENT_RARITIES } from "../web/Utils/achievements.js";
import { getNextUnlocks } from "../web/Utils/nextUnlocks.js";
import { getThemeRarity } from "../web/Themes/ThemeRarity.js";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { GEO_POLICY } from "../web/Config/geoPolicy.js";
import { achievementGeoPreview } from "../web/Utils/geoEconomy.js";
import { Link, ProgressBar, Txt } from "./ui";

const format = (v) => v.toLocaleString("en-GB");

function RewardProgress({ current, total, percentage, unit = "", color }) {
  const value = Math.max(0, Math.min(current, total));
  return <View style={{ gap: 4 }}>
    <ProgressBar percent={percentage} color={color} />
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Txt secondary style={{ fontSize: 13 }}>{format(value)} / {format(total)}{unit ? " " + unit : ""}</Txt>
      <Txt secondary style={{ fontSize: 13 }}>{format(total - value)} remaining</Txt>
    </View>
  </View>;
}

function GeoReward({ achievement, geo, compact }) {
  const { t } = useThemes();
  if (!GEO_SHOP_ENABLED) return null;
  const reward = achievementGeoPreview("normal", geo, achievement, GEO_POLICY);
  if (!reward) return null;
  return <View style={{ gap: 2 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Coins size={18} color={t.accent} />
      <Txt>{reward.status === "credited" ? "Geo reward credited" : reward.status === "pending" ? "Geo reward pending" : "Reward:"}{" "}
        {reward.status !== "credited" && <Txt style={{ fontWeight: "800" }}>+{format(reward.amount)} Geo</Txt>}</Txt>
    </View>
    {reward.status !== "credited" && reward.bonusPercent > 0 &&
      <Txt secondary style={{ fontSize: 13 }}>{format(reward.base)} base + {format(reward.bonusGeo)} Scholar's Wisdom{!compact ? " (" + reward.bonusPercent + "%)" : ""}</Txt>}
  </View>;
}

function GoalCard({ color, icon, title, subtitle, percent, children }) {
  const { t } = useThemes();
  return <View style={{ gap: 8, padding: 14, backgroundColor: t.elevated, borderColor: color, borderWidth: 1, borderRadius: t.radius.medium }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View style={{ width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: color }}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Txt style={{ fontWeight: "800" }}>{title}</Txt>
        <Txt style={{ color, fontSize: 13, lineHeight: 18 }}>{subtitle}</Txt>
      </View>
      <Txt style={{ fontWeight: "800" }}>{percent}%</Txt>
    </View>
    {children}
  </View>;
}

function AchievementGoal({ achievement: a, geo }) {
  const { t } = useThemes();
  const rarity = ACHIEVEMENT_RARITIES[a.rarity];
  const color = rarity?.color || t.accent;
  return <GoalCard color={color} icon={<Trophy size={24} color={color} />} title={a.name} subtitle={rarity?.name} percent={Math.floor(a.percentage)}>
    <Txt secondary>{a.description}</Txt>
    <GeoReward achievement={a} geo={geo} compact />
    {a.themeName && <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Palette size={16} color={t.accent} /><Txt>Unlocks {a.themeName}</Txt></View>}
    <RewardProgress current={a.current} total={a.target} percentage={a.percentage} color={color} />
  </GoalCard>;
}

function ThemeGoal({ theme: th }) {
  const rarity = getThemeRarity(th);
  const game = th.game || (th.requirement.type === "game" ? th.requirement.value : null);
  const merchant = th.requirement.type === "merchant";
  const description = merchant ? th.requirement.description : th.requirement.type === "region" ? "Regional collection"
    : th.requirement.type === "rarity" ? "Collect every " + th.requirement.value + " card"
    : th.requirement.type === "game" ? "Complete game collection" : "Complete both collections";
  const missing = "/collection?" + new URLSearchParams({ mode: "normal", theme: th.id, status: "missing" }).toString();
  return <GoalCard color={rarity.color} icon={<Lock size={20} color={rarity.color} />} title={th.name} subtitle={rarity.name} percent={Math.floor(th.percentage)}>
    <Txt secondary>{description}{game ? " · " + (game === "hollow" ? "Hollow Knight" : "Silksong") : ""}</Txt>
    <RewardProgress current={th.collected} total={th.total} percentage={th.percentage} unit={merchant ? "" : "cards"} color={rarity.color} />
    <Link to={merchant ? "/shop" : missing} chevron>{merchant ? "Visit Geo Shop" : "View missing cards"}</Link>
  </GoalCard>;
}

export default memo(function NextUnlocks({ achievements, geo, requirementsLoading, requirementsError, endless }) {
  const { t, library, getAvailability, readiness, isLoading, error } = useThemes();
  const { nextAchievements, nextThemes } = useMemo(() => getNextUnlocks(achievements, library, getAvailability), [achievements, library, getAvailability]);
  const loading = requirementsLoading || isLoading;
  const incomplete = Boolean(requirementsError || error || !readiness.cardsReady || !readiness.regionsReady || readiness.catalogMismatch);
  const confirmedAchievements = achievements.filter((a) => a.unlocked && (!a.themeId || getAvailability(a.themeId) === "unlocked")).length;
  const confirmedThemes = library.filter((x) => getAvailability(x.id) === "unlocked").length;
  const complete = !loading && !incomplete;
  const Group = ({ icon: Icon, title, count, children }) => <View style={{ gap: 10 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Icon size={23} color={t.accent} /><Txt style={{ fontSize: 19, fontWeight: "800" }}>{title}</Txt></View>
    <Txt secondary>{count} unlocked</Txt>
    {children}
  </View>;
  return <View style={{ gap: 16 }}>
    <View style={{ gap: 4 }}>
      <Txt style={{ fontSize: 22, fontWeight: "800" }} accessibilityRole="header">Next Unlocks</Txt>
      <Txt secondary>{endless ? "Your Normal Mode goals. Endless progress does not count." : "Your closest rewards in Normal Mode."}</Txt>
      {loading ? <Txt secondary>Loading collection requirements…</Txt>
        : incomplete ? <Txt secondary>Some reward requirements are unavailable. Showing confirmed progress only.</Txt> : null}
    </View>
    <Group icon={Trophy} title="Next Achievements" count={confirmedAchievements + (complete ? " / " + achievements.length : "")}>
      {nextAchievements.map((a) => <AchievementGoal key={a.id} achievement={a} geo={geo} />)}
      {!nextAchievements.length && <Txt secondary>{complete && achievements.length > 0 && confirmedAchievements === achievements.length ? "All achievements unlocked!" : loading ? "Finding your next achievements…" : "No confirmed locked achievements to show."}</Txt>}
      <Link to="/achievements" chevron>View all achievements</Link>
    </Group>
    <Group icon={Palette} title="Next Themes" count={confirmedThemes + (complete ? " / " + library.length : "")}>
      {nextThemes.map((x) => <ThemeGoal key={x.id} theme={x} />)}
      {!nextThemes.length && <Txt secondary>{complete && library.length > 0 && confirmedThemes === library.length ? "All themes unlocked!" : loading ? "Finding your next themes…" : "No confirmed locked themes to show."}</Txt>}
      <Link to="/themes" chevron>View all themes</Link>
    </Group>
  </View>;
});
