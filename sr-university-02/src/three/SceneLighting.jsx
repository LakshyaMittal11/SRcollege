export default function SceneLighting() {
  return (
    <>
      {/* Global Lighting */}

      <ambientLight intensity={0.8} />

      <hemisphereLight
        args={["#fff5e8", "#51404b", 1.4]}
      />

      {/* Main Light */}

      <directionalLight
        position={[4, 6, 5]}
        intensity={3}
        color="#fff2df"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-normalBias={0.02}
      />

      {/* Fill Light */}

      <directionalLight
        position={[-4, 2, 3]}
        intensity={1.2}
        color="#e8d9ff"
      />

      {/* Cinematic Rim Light */}

      <directionalLight
        position={[1, 4, -5]}
        intensity={2.5}
        color="#ffcba4"
      />
    </>
  );
}