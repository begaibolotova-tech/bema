import { Composition } from "remotion";
import { Main } from "./Main";
import { Cover } from "./Cover";
import { Okean, OkeanStory } from "./Okean";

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
      <Composition id="OkeanStory" component={OkeanStory} durationInFrames={1} fps={30} width={1080} height={1920} />
    </>
  );
};
