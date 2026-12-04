import { MyComposition } from "./Composition";
import { PandaBalloonComposition } from "./PandaBalloon";
import { PandaStyleStills } from "./PandaStyles";
import { PandaWinterComposition } from "./PandaWinter";
import { Panda3DComposition } from "./Panda3D";
import { PandaBambooComposition } from "./PandaBamboo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PandaBalloonComposition />
      <PandaStyleStills />
      <PandaWinterComposition />
      <Panda3DComposition />
      <PandaBambooComposition />
    </>
  );
};
