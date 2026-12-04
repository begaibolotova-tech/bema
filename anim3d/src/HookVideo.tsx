import React from "react";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { CorridorScene } from "./scenes/CorridorScene";
import { DaughtersScene } from "./scenes/DaughtersScene";
import { NotebookScene } from "./scenes/NotebookScene";
import { TitleScene } from "./scenes/TitleScene";

export const FADE = 15;
// 360 + 300 + 300 + 150 - 3 * 15
export const HOOK_DURATION = 1065;

export const HookVideo: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Corridor" durationInFrames={360}>
      <CorridorScene />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />
    <TransitionSeries.Sequence name="Daughters" durationInFrames={300}>
      <DaughtersScene />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />
    <TransitionSeries.Sequence name="Notebook" durationInFrames={300}>
      <NotebookScene />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />
    <TransitionSeries.Sequence name="Title" durationInFrames={150}>
      <TitleScene />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
