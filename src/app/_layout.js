import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { hydrate } from "../shims/bootstrap";
import { ThemeProvider, useThemes } from "../theme/ThemeProvider";
import BottomNav from "../components/BottomNav";
import { AudioProvider } from "../audio/AudioProvider";
import MusicPlayer from "../components/MusicPlayer";
import { PackFeedbackMonitor } from "../components/PackFeedback";
import { installNotifications } from "../audio/notifications";
import { RateChangeNotice, RegionalUpdateCelebrations } from "../components/Notices";
import GeoWelcome from "../components/GeoWelcome";

installNotifications();

function Shell() {
  const { t } = useThemes();
  return <View style={{ flex: 1, backgroundColor: t.background }}>
    <StatusBar style="light" />
    <View style={{ flex: 1 }}><Slot /></View>
    <RegionalUpdateCelebrations />
    <RateChangeNotice />
    <MusicPlayer />
    <BottomNav />
    <GeoWelcome />
    <PackFeedbackMonitor />
  </View>;
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => { hydrate().finally(() => setReady(true)); }, []);
  if (!ready) return <View style={{ flex: 1, backgroundColor: "#0b0f17", alignItems: "center", justifyContent: "center" }}><ActivityIndicator color="#a8ccff" /></View>;
  return <SafeAreaProvider><ThemeProvider><AudioProvider><Shell /></AudioProvider></ThemeProvider></SafeAreaProvider>;
}
