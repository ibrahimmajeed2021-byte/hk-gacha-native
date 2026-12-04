import { Trophy } from "lucide-react-native";
import Screen from "../components/Screen";
import { PageHeader, Panel, Txt } from "../components/ui";

export default function Page() {
  return <Screen>
    <PageHeader title="Achievements" icon={Trophy} description="Track and claim achievements." />
    <Panel><Txt secondary>This screen is being ported from the web app and arrives in a later stage.</Txt></Panel>
  </Screen>;
}
