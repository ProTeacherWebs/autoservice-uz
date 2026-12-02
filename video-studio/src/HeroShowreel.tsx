import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

interface SceneConfig {
  file: string;
  label: string;
  scaleFrom: number;
  scaleTo: number;
  xFrom: number;
  xTo: number;
  yFrom: number;
  yTo: number;
}

const SCENES: SceneConfig[] = [
  {
    file: "scenes/scene-1.jpg",
    label: "TASHKENT / SERVICE STUDIO",
    scaleFrom: 1.04,
    scaleTo: 1.13,
    xFrom: -16,
    xTo: 16,
    yFrom: 6,
    yTo: -6,
  },
  {
    file: "scenes/scene-2.jpg",
    label: "BAY 02 / BYD & HYBRID LIFT",
    scaleFrom: 1.12,
    scaleTo: 1.04,
    xFrom: 14,
    xTo: -14,
    yFrom: -8,
    yTo: 6,
  },
  {
    file: "scenes/scene-3.jpg",
    label: "TORQUE CALIBRATION",
    scaleFrom: 1.03,
    scaleTo: 1.12,
    xFrom: -10,
    xTo: 12,
    yFrom: 8,
    yTo: -8,
  },
  {
    file: "scenes/scene-4.jpg",
    label: "GLASS CARE BAYS",
    scaleFrom: 1.11,
    scaleTo: 1.04,
    xFrom: 16,
    xTo: -12,
    yFrom: -6,
    yTo: 6,
  },
  {
    file: "scenes/scene-5.jpg",
    label: "VEKTOR AUTO TASHKENT",
    scaleFrom: 1.04,
    scaleTo: 1.14,
    xFrom: 0,
    xTo: 0,
    yFrom: 10,
    yTo: -10,
  },
];

const SCENE_DURATION = 75; // 2.5s @ 30fps

const SceneShot: React.FC<{ scene: SceneConfig }> = ({ scene }) => {
  const frame = useCurrentFrame();

  const scale = interpolate(
    frame,
    [0, SCENE_DURATION],
    [scene.scaleFrom, scene.scaleTo],
    { extrapolateRight: "clamp" },
  );
  const translateX = interpolate(
    frame,
    [0, SCENE_DURATION],
    [scene.xFrom, scene.xTo],
    { extrapolateRight: "clamp" },
  );
  const translateY = interpolate(
    frame,
    [0, SCENE_DURATION],
    [scene.yFrom, scene.yTo],
    { extrapolateRight: "clamp" },
  );

  // Subtle 5-frame cross-fade dip at edges for crisp mygarage.dk rhythmic cut
  const opacity = interpolate(
    frame,
    [0, 6, SCENE_DURATION - 6, SCENE_DURATION],
    [0.25, 1, 1, 0.25],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#111315", opacity }}>
      <Img
        src={staticFile(scene.file)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
        }}
      />

      {/* Anthracite + cold bronze film grade overlay */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(17,19,21,0.52) 0%, rgba(17,19,21,0.18) 45%, rgba(17,19,21,0.72) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 78% 22%, rgba(168,144,96,0.14), transparent 48%)",
        }}
      />

      {/* Subtle architectural telemetry tag in upper-right corner */}
      <div
        style={{
          position: "absolute",
          right: 36,
          top: 32,
          color: "rgba(197, 174, 126, 0.55)",
          fontFamily: "monospace",
          fontSize: 13,
          letterSpacing: "0.22em",
        }}
      >
        {scene.label}
      </div>
    </AbsoluteFill>
  );
};

export const HeroShowreel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#111315" }}>
      {SCENES.map((scene, idx) => (
        <Sequence
          key={scene.file}
          from={idx * SCENE_DURATION}
          durationInFrames={SCENE_DURATION}
        >
          <SceneShot scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
