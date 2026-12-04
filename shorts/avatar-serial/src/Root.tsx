import { Ep3DCompositions } from "./Ep3D";
import { StyleStills } from "./Styles";
import { SeriesCompositions } from "./Series";
import { MyComposition } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <SeriesCompositions />
      <StyleStills />
      <Ep3DCompositions />
    </>
  );
};
