import { memo, useState } from "react";
import { Image, View } from "react-native";
import { artworkSources } from "../web/Utils/cardArtwork.js";
import { Txt } from "./ui";

function Artwork({ card, style, sources }) {
  const [index, setIndex] = useState(0);
  const source = sources[index];
  const background = index === 0 && source === card.imageUrl && card.artworkComposition?.mode === "layered"
    ? card.artworkComposition.backgroundImageUrl : null;
  return <View style={[{ overflow: "hidden", borderRadius: 8, backgroundColor: "#10141c" }, style]}>
    {background && <Image source={{ uri: background }} resizeMode="cover" style={{ position: "absolute", width: "100%", height: "100%" }} />}
    {source
      ? <Image key={source} source={{ uri: source }} resizeMode="contain" accessibilityLabel={card.name}
          onError={() => setIndex((i) => i + 1)} style={{ width: "100%", height: "100%" }} />
      : <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 6 }} accessibilityLabel={card.name + " — artwork unavailable"}>
          <Txt style={{ fontSize: 22 }}>◇</Txt>
          <Txt style={{ fontSize: 12, lineHeight: 16, fontWeight: "700", textAlign: "center" }}>{card.name}</Txt>
          <Txt secondary style={{ fontSize: 11, lineHeight: 14 }}>{card.game === "hollow" ? "Hollow Knight" : "Silksong"}</Txt>
        </View>}
    {index === 0 && source && card.artworkRelation && <Txt style={{ position: "absolute", bottom: 2, right: 4, fontSize: 9, lineHeight: 12, backgroundColor: "#000a", paddingHorizontal: 4, borderRadius: 4 }}>Related artwork</Txt>}
  </View>;
}

function CardArtwork({ card, style }) {
  const sources = artworkSources(card);
  return <Artwork key={card.id + "|" + sources.join("|")} card={card} style={style} sources={sources} />;
}
export default memo(CardArtwork);
