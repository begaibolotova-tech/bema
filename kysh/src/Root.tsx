import { Composition } from "remotion";
import { Main } from "./Main";
import { Cover } from "./Cover";
import { Okean, OkeanStory } from "./Okean";
import { Kosmos } from "./Kosmos";
import { KosmosCover } from "./KosmosCover";
import { Ai, AiCover } from "./Ai";
import { Adamsyz, AdamsyzCover } from "./Adamsyz";
import { Toktoo, ToktooCover } from "./Toktoo";
import { Kara, KaraCover } from "./Kara";
import { Jaryk, JarykCover } from "./Jaryk";
import { Svet, SvetCover } from "./Svet";
import { MandarinVideo, MandarinCover } from "./Mandarin";
import { Orozo, OrozoCover } from "./Orozo";
import { Kitep, KitepCover } from "./Kitep";
import { Dino, DinoCover } from "./Dino";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KyshBishkek"
        component={Main}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Cover"
        component={Cover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ variant: "cover" as const }}
      />
      <Composition
        id="StoryLink"
        component={Cover}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ variant: "story" as const }}
      />
      <Composition id="Okean" component={Okean} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="Kosmos" component={Kosmos} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="KosmosCover" component={KosmosCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="KosmosStory" component={KosmosCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Ai" component={Ai} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="AiCover" component={AiCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="AiStory" component={AiCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Adamsyz" component={Adamsyz} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="AdamsyzCover" component={AdamsyzCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="AdamsyzStory" component={AdamsyzCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Toktoo" component={Toktoo} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="ToktooCover" component={ToktooCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="ToktooStory" component={ToktooCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Kara" component={Kara} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="KaraCover" component={KaraCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="KaraStory" component={KaraCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Jaryk" component={Jaryk} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="JarykCover" component={JarykCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="JarykStory" component={JarykCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Svet" component={Svet} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="SvetCover" component={SvetCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="SvetStory" component={SvetCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Mandarin" component={MandarinVideo} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="MandarinCover" component={MandarinCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="MandarinStory" component={MandarinCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Orozo" component={Orozo} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="OrozoCover" component={OrozoCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="OrozoStory" component={OrozoCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Kitep" component={Kitep} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="KitepCover" component={KitepCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="KitepStory" component={KitepCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="Dino" component={Dino} durationInFrames={1800} fps={30} width={1080} height={1920} />
      <Composition id="DinoCover" component={DinoCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "cover" as const }} />
      <Composition id="DinoStory" component={DinoCover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ variant: "story" as const }} />
      <Composition id="OkeanStory" component={OkeanStory} durationInFrames={1} fps={30} width={1080} height={1920} />
    </>
  );
};
