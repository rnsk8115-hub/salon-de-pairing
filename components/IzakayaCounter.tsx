"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";
import { Suspense, useMemo, useRef, useEffect } from "react";
import { Box3, Vector3, Plane, Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useRouter } from "next/navigation";
import { Sake, SakeGenre } from "@/lib/types";
import { getBottlePositions, saveBottlePosition } from "@/lib/storage";

interface IzakayaCounterProps {
  sakes: Sake[];
}

const CAM_POS: [number, number, number] = [3.2, 2.6, 3.8];
const CAM_TARGET: [number, number, number] = [0, 0.0, 0];

// カウンター設定
const SLOTS_PER_COUNTER = 15;
const COUNTER_OFFSET_X  = 1.05; // カウンター間の距離（モデル幅 0.785 + 余白）
const PLACE_Y           = 0.04;

// 1つのカウンターのスロット相対位置（X=0基準）
const BASE_SLOT_OFFSETS: [number, number, number][] = [
  [-0.27, PLACE_Y, 0.18], [-0.13, PLACE_Y, 0.18], [0, PLACE_Y, 0.18],  [0.13, PLACE_Y, 0.18],  [0.27, PLACE_Y, 0.18],
  [-0.27, PLACE_Y, 0.06], [-0.13, PLACE_Y, 0.06], [0, PLACE_Y, 0.06],  [0.13, PLACE_Y, 0.06],  [0.27, PLACE_Y, 0.06],
  [-0.27, PLACE_Y,-0.08], [-0.13, PLACE_Y,-0.08], [0, PLACE_Y, -0.08], [0.13, PLACE_Y, -0.08], [0.27, PLACE_Y, -0.08],
];

function buildAllSlots(counterCount: number): [number, number, number][] {
  const slots: [number, number, number][] = [];
  for (let ci = 0; ci < counterCount; ci++) {
    const cx = ci * COUNTER_OFFSET_X;
    BASE_SLOT_OFFSETS.forEach(([x, y, z]) => slots.push([cx + x, y, z]));
  }
  return slots;
}

function nearestSlot(x: number, z: number, slots: [number, number, number][]) {
  let idx = 0, best = Infinity;
  slots.forEach(([sx, , sz], i) => {
    const d = (x - sx) ** 2 + (z - sz) ** 2;
    if (d < best) { best = d; idx = i; }
  });
  return idx;
}

const dragPlane   = new Plane(new Vector3(0, 1, 0), -PLACE_Y);
const intersectPt = new Vector3();

// ===== 複数カウンターモデル =====
function CounterModels({ count }: { count: number }) {
  const { scene } = useGLTF('/models/counter.glb');
  const clones = useMemo(
    () => Array.from({ length: count }, () => scene.clone()),
    [scene, count],
  );
  return (
    <>
      {clones.map((clone, i) => (
        <primitive key={i} object={clone} position={[i * COUNTER_OFFSET_X, 0, 0]} />
      ))}
    </>
  );
}

// ===== スロットリング =====
function SlotRings({ slots }: { slots: [number, number, number][] }) {
  return (
    <>
      {slots.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.056, 32]} />
            <meshBasicMaterial color="#C9A96E" transparent opacity={0.15} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
            <ringGeometry args={[0.052, 0.062, 32]} />
            <meshBasicMaterial color="#C9A96E" transparent opacity={0.65} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// ===== GLBパス =====
const GENRE_TO_PATH: Record<string, string> = {
  '日本酒':    '/models/日本酒.glb',
  'ワイン':    '/models/ワイン.glb',
  'ウイスキー': '/models/ウィスキー.glb',
  '焼酎':     '/models/焼酎.glb',
  'ビール':    '/models/ビール.glb',
  'その他':    '/models/日本酒.glb',
};
const BOTTLE_SCALE = 0.18;

// ===== ドラッグ可能ボトル =====
function DraggableBottle({ genre, sakeId, defaultSlot, allSlots, orbitRef }: {
  genre: SakeGenre;
  sakeId: string;
  defaultSlot: number;
  allSlots: [number, number, number][];
  orbitRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const router  = useRouter();
  const { raycaster, pointer, camera } = useThree();
  const { scene } = useGLTF(GENRE_TO_PATH[genre] ?? GENRE_TO_PATH['日本酒']);

  const { cloned, yOff } = useMemo(() => {
    const cloned = scene.clone();
    const yOff   = -new Box3().setFromObject(cloned).min.y;
    return { cloned, yOff };
  }, [scene]);

  const groupRef   = useRef<Group>(null);
  const isDragging = useRef(false);
  const didMove    = useRef(false);
  const slotRef    = useRef(defaultSlot);
  const slotsRef   = useRef(allSlots);
  slotsRef.current = allSlots; // 常に最新スロットを参照

  // 初期配置
  useEffect(() => {
    const saved = getBottlePositions()[sakeId];
    const idx   = saved ? nearestSlot(saved[0], saved[2], allSlots) : defaultSlot;
    slotRef.current = idx;
    const [x, y, z] = allSlots[idx] ?? allSlots[0];
    groupRef.current?.position.set(x, y, z);
  }, [sakeId, defaultSlot, allSlots]);

  // グローバルpointerupで確定
  useEffect(() => {
    const onUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      if (orbitRef.current) orbitRef.current.enabled = true;
      const slot = slotsRef.current[slotRef.current];
      if (slot) {
        groupRef.current?.position.set(slot[0], slot[1], slot[2]);
        saveBottlePosition(sakeId, slot);
      }
    };
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, [sakeId, orbitRef]);

  // ドラッグ中スナップ
  useFrame(() => {
    if (!isDragging.current || !groupRef.current) return;
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
      const idx = nearestSlot(intersectPt.x, intersectPt.z, slotsRef.current);
      slotRef.current = idx;
      const [x, y, z] = slotsRef.current[idx];
      groupRef.current.position.set(x, y, z);
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        isDragging.current = true;
        didMove.current    = false;
        if (orbitRef.current) orbitRef.current.enabled = false;
      }}
      onPointerMove={() => { if (isDragging.current) didMove.current = true; }}
      onPointerUp={(e) => {
        e.stopPropagation();
        if (!didMove.current) router.push(`/stocks/${sakeId}`);
        didMove.current = false;
      }}
    >
      <primitive object={cloned} scale={BOTTLE_SCALE} position={[0, yOff * BOTTLE_SCALE, 0]} />
    </group>
  );
}

// ===== シーン =====
function Scene({ sakes }: { sakes: Sake[] }) {
  const orbitRef     = useRef<OrbitControlsImpl | null>(null);
  const counterCount = Math.ceil(Math.max(sakes.length, 1) / SLOTS_PER_COUNTER);
  const allSlots     = useMemo(() => buildAllSlots(counterCount), [counterCount]);

  // カウンターが増えたらカメラターゲットを中央に移動
  const centerX = ((counterCount - 1) * COUNTER_OFFSET_X) / 2;

  return (
    <>
      <ambientLight intensity={2.5} color="#FFF4D0" />
      <directionalLight position={[5, 8, 5]}  intensity={3.5} color="#FFE8A0" />
      <directionalLight position={[-3, 4, 2]} intensity={1.5} color="#FFC060" />

      <OrbitControls
        ref={orbitRef}
        target={[centerX, 0, 0]}
        enablePan enableZoom enableRotate
        zoomSpeed={0.8} rotateSpeed={0.6}
      />

      <CounterModels count={counterCount} />
      <SlotRings slots={allSlots} />

      {sakes.map((sake, i) => (
        <DraggableBottle
          key={sake.id}
          genre={sake.genre}
          sakeId={sake.id}
          defaultSlot={i % allSlots.length}
          allSlots={allSlots}
          orbitRef={orbitRef}
        />
      ))}
    </>
  );
}

useGLTF.preload('/models/counter.glb');
Object.values(GENRE_TO_PATH).forEach((p) => useGLTF.preload(p));

export default function IzakayaCounter({ sakes }: IzakayaCounterProps) {
  return (
    <div style={{ width: "100%", height: "320px" }}>
      <Canvas dpr={[1, 2]} gl={{ antialias: true }} camera={{ position: CAM_POS, fov: 26 }}>
        <Suspense fallback={null}>
          <Scene sakes={sakes} />
        </Suspense>
      </Canvas>
    </div>
  );
}
