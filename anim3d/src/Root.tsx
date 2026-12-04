import React from "react";
import { Composition, Folder } from "remotion";
import { HookVideo, HOOK_DURATION } from "./HookVideo";
import { CorridorScene, CORRIDOR_DURATION } from "./scenes/CorridorScene";
import { DaughtersScene, DAUGHTERS_DURATION } from "./scenes/DaughtersScene";
import { NotebookScene, NOTEBOOK_DURATION } from "./scenes/NotebookScene";
import { TitleScene, TITLE_DURATION } from "./scenes/TitleScene";

const size = { width: 1920, height: 1080, fps: 30 };

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Ep01-Scenes">
      <Composition id="Corridor" component={CorridorScene} durationInFrames={CORRIDOR_DURATION} {...size} />
      <Composition id="Daughters" component={DaughtersScene} durationInFrames={DAUGHTERS_DURATION} {...size} />
      <Composition id="Notebook" component={NotebookScene} durationInFrames={NOTEBOOK_DURATION} {...size} />
      <Composition id="Title" component={TitleScene} durationInFrames={TITLE_DURATION} {...size} />
    </Folder>
    <Composition id="Ep01Hook" component={HookVideo} durationInFrames={HOOK_DURATION} {...size} />
  </>
);
