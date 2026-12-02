import { Composition } from "remotion";
import { Cartoon } from "./Cartoon";

export const MyComposition = () => {
  return (
    <Composition
      id="AiperiCartoon"
      component={Cartoon}
      durationInFrames={600}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
