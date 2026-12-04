import { MyComposition } from "./Composition";
import { PandaBalloonComposition } from "./PandaBalloon";
import { PandaStyleStills } from "./PandaStyles";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PandaBalloonComposition />
      <PandaStyleStills />
    </>
  );
};
