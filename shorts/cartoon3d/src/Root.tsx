import { MyComposition } from "./Composition";
import { PandaBalloonComposition } from "./PandaBalloon";
import { PandaStyleStills } from "./PandaStyles";
import { PandaWinterComposition } from "./PandaWinter";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PandaBalloonComposition />
      <PandaStyleStills />
      <PandaWinterComposition />
    </>
  );
};
