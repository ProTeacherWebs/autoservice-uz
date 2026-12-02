import React from "react";
import { Composition } from "remotion";
import { HeroShowreel } from "./HeroShowreel";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HeroShowreel"
      component={HeroShowreel}
      durationInFrames={375}
      fps={30}
      width={1280}
      height={720}
    />
  );
};
