import { MyComposition } from "./Composition";
import { PandaBalloonComposition } from "./PandaBalloon";
import { PandaStyleStills } from "./PandaStyles";
import { PandaWinterComposition } from "./PandaWinter";
import { Panda3DComposition } from "./Panda3D";
import { PandaBambooComposition } from "./PandaBamboo";
import { Ep3Composition } from "./momo/Ep3Banana";
import { Ep4Composition } from "./momo/Ep4Dumpling";
import { Ep5Composition } from "./momo/Ep5Bubbles";
import { Ep6Composition } from "./momo/Ep6Sleepy";
import { BrandingCompositions } from "./momo/Branding";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <PandaBalloonComposition />
      <PandaStyleStills />
      <PandaWinterComposition />
      <Panda3DComposition />
      <PandaBambooComposition />
      <Ep3Composition />
      <Ep4Composition />
      <Ep5Composition />
      <Ep6Composition />
      <BrandingCompositions />
    </>
  );
};
