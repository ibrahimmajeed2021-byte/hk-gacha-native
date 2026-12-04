import { BookOpen, Eye, Infinity as InfinityIcon, Layers, LibraryBig, Palette, Settings, ShieldCheck, Trophy } from "lucide-react-native";
import { View } from "react-native";
import Screen from "../components/Screen";
import { H2, Link, PageHeader, Panel, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import { MAX_PACKS, REGEN_TIME } from "../web/Hooks/usePacks.js";
import { RARITY_POINTS } from "../web/Utils/packScore.js";

const tiers = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];

const STEPS = [
  [Layers, "Open a pack", `Each pack contains 8 randomly selected cards. In Normal Mode, you can store up to ${MAX_PACKS} packs and restore one every ${REGEN_TIME / 60000} minutes until full.`],
  [Eye, "Reveal your cards", "Tap a card to flip it, or use Reveal All. Finish revealing your current Normal pack before opening another. Rare pulls have special reveal effects."],
  [LibraryBig, "Build your collection", "New cards increase completion. Duplicates still count towards your pack score but do not increase unique collection progress. Browse Collected, Missing or All Cards to see what you need."],
  [Trophy, "Earn rewards", "Complete achievements and collect every required card for themes. Collect soundtrack cards in Normal Mode to unlock eligible music. New themes can be equipped after finishing the pack."],
];

function Box({ children }) {
  const { t } = useThemes();
  return <View style={{ gap: 8, padding: 12, backgroundColor: t.background, borderWidth: 1, borderColor: t.border, borderRadius: t.radius.medium }}>{children}</View>;
}

export default function Page() {
  const { t } = useThemes();
  return <Screen>
    <PageHeader title="How to Play" icon={BookOpen} backTo="/" backLabel="Back to Home"
      description="A beginner's guide to collecting cards and earning rewards in HK Gacha." />

    <Panel>
      <H2>Your goal</H2>
      <Txt secondary style={{ lineHeight: 24 }}>Build a collection of Hollow Knight and Silksong cards, discover new appearances and beat your best pack score. Start in Normal Mode to earn achievement, theme and soundtrack rewards.</Txt>
      <Link to="/packs" icon={Layers}>Open your first pack</Link>
    </Panel>

    <Panel>
      <H2>Getting started</H2>
      <View style={{ gap: 16 }}>
        {STEPS.map(([Icon, title, text], i) => <View key={title} style={{ flexDirection: "row", gap: 10 }}>
          <Icon size={25} color={t.accent} />
          <View style={{ flex: 1 }}>
            <Txt style={{ fontWeight: "700" }}>{i + 1}. {title}</Txt>
            <Txt secondary style={{ lineHeight: 24, marginTop: 5 }}>{text}</Txt>
          </View>
        </View>)}
      </View>
    </Panel>

    <Panel>
      <H2>Choose your game mode</H2>
      <Box>
        <Layers size={25} color={t.accent} />
        <Txt style={{ fontWeight: "700" }}>Normal Mode</Txt>
        <Txt secondary style={{ lineHeight: 24 }}>Timed packs, your main collection, achievements, themes and music rewards.</Txt>
        <Link to="/packs">Play Normal</Link>
      </Box>
      <Box>
        <InfinityIcon size={25} color={t.accent} />
        <Txt style={{ fontWeight: "700" }}>Endless Mode</Txt>
        <Txt secondary style={{ lineHeight: 24 }}>Unlimited packs and separate progress. No new achievement, theme or soundtrack unlocks. Opening another pack can skip unrevealed cards.</Txt>
        <Link to="/endless">Play Endless</Link>
      </Box>
    </Panel>

    <Panel>
      <H2>Card rarity & scores</H2>
      <Txt secondary style={{ lineHeight: 24 }}>Every revealed card contributes points to your completed pack. Higher rarities are worth more. Drop probabilities increase for unfinished rarity pools after each completed pool, up to 10×. Only current unique-card completion counts for the boost; a particular card is never guaranteed. Historical pack scores retain the original pull rarity.</Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {tiers.map((id) => <View key={id} style={{ width: "48.5%" }}>
          <Box>
            <Txt style={{ fontWeight: "700", textTransform: "capitalize" }}>{id}</Txt>
            <Txt secondary>{RARITY_POINTS[id]} points</Txt>
          </Box>
        </View>)}
      </View>
      <Txt secondary style={{ lineHeight: 24 }}>See Home → Drop Rate & Scoring Information for the current original and adjusted probabilities.</Txt>
    </Panel>

    <Panel>
      <H2>Explore rewards</H2>
      <Txt secondary style={{ lineHeight: 24 }}>Achievements track milestones. Themes are earned by completing regional, rarity or game collections in Normal Mode. Equipped themes can also be used in Endless Mode.</Txt>
      <Link to="/rewards" icon={Palette}>Explore Rewards</Link>
    </Panel>

    <Panel>
      <H2>Keep your progress safe</H2>
      <Txt secondary style={{ lineHeight: 24 }}>Your game saves are stored on this device. Export both modes in Settings → Save Data before switching devices or deleting the app. Import into the matching mode.</Txt>
      <Link to="/settings?section=saved-progress" icon={ShieldCheck}>Save Data</Link>
      <Txt secondary style={{ lineHeight: 24 }}>Settings also lets you change text size, skip reveal animations, adjust sound, enable supported notifications and install updates.</Txt>
      <Link to="/settings" icon={Settings}>Settings</Link>
    </Panel>
  </Screen>;
}
