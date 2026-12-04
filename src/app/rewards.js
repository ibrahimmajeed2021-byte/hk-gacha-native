import { View } from "react-native";
import { ChevronRight, Palette, Trophy } from "lucide-react-native";
import Screen from "../components/Screen";
import NextUnlocks from "../components/NextUnlocks";
import { Link, PageHeader, Panel, ProgressBar, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import useRewardAchievements from "../web/Hooks/useRewardAchievements.js";
import { rewardSummary } from "../web/Utils/rewardPresentation.js";

function Destination({ to, Icon, title, summary }) {
  const { t } = useThemes();
  return <Link to={to} style={{ flexDirection: "column", alignItems: "stretch", padding: 14, gap: 8, justifyContent: "flex-start" }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Icon size={24} color={t.accent} /><Txt style={{ flex: 1, fontSize: 18, fontWeight: "800", textAlign: "left" }}>{title}</Txt><ChevronRight size={18} color={t.accent} />
    </View>
    <Txt style={{ fontSize: 24, fontWeight: "900", lineHeight: 30, textAlign: "left" }}>{summary.unlocked}{summary.total !== null ? " / " + summary.total : " confirmed"}</Txt>
    {summary.total !== null && <ProgressBar percent={summary.total ? summary.unlocked / summary.total * 100 : 0} />}
    <Txt secondary style={{ fontSize: 13, textAlign: "left" }}>{summary.total === null ? "Unlocked · full progress unavailable" : summary.percentage.toFixed(1) + "% unlocked"}</Txt>
  </Link>;
}

export default function Rewards() {
  const { progress, achievements, loading, completeData } = useRewardAchievements();
  const { library, getAvailability } = useThemes();
  const a = rewardSummary(achievements, (x) => x.unlocked, (x) => x.requirementsAvailable !== false, completeData);
  const th = rewardSummary(library, (x) => getAvailability(x.id) === "unlocked", (x) => getAvailability(x.id) !== "unavailable", completeData);
  return <Screen>
    <PageHeader title="Rewards" icon={Trophy} description="Track your achievements and discover appearances to unlock." />
    <Txt secondary>Rewards are earned in Normal Mode. Unlocked themes can be used in either mode.</Txt>
    {loading ? <Txt secondary>Loading reward requirements…</Txt> : !completeData ? <Txt secondary>Some requirements are unavailable. Showing confirmed progress.</Txt> : null}
    <Destination to="/achievements" Icon={Trophy} title="Achievements" summary={a} />
    <Destination to="/themes" Icon={Palette} title="Themes" summary={th} />
    <NextUnlocks achievements={achievements} geo={progress.geo} requirementsLoading={loading} requirementsError={!completeData && !loading} endless={false} />
  </Screen>;
}
