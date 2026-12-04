import { BookOpen } from "lucide-react-native";
import Screen from "../components/Screen";
import { PageHeader, Panel, Txt } from "../components/ui";

export default function Page() {
  return <Screen>
    <PageHeader title="How to Play" icon={BookOpen} description="Learn how packs, rarity and scoring work." />
    <Panel><Txt secondary>This screen is being ported from the web app and arrives in a later stage.</Txt></Panel>
  </Screen>;
}
