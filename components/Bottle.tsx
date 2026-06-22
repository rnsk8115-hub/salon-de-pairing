"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh } from "three";
import { SakeGenre } from "@/lib/types";

interface BottleProps {
  position: [number, number, number];
  genre: SakeGenre;
  index: number;
}

const GENRE_COLORS: Record<SakeGenre, { body: string; neck: string; label: string }> = {
  '日本酒': { body: '#2D5A27', neck: '#1A3A16', label: '#F5F0E8' },
  'ワイン':  { body: '#6B1A1A', neck: '#4A0E0E', label: '#F5F0E8' },
  'ウイスキー': { body: '#8B6914', neck: '#5C4510', label: '#F5F0E8' },
  '焼酎':   { body: '#3D3D3D', neck: '#222222', label: '#F5F0E8' },
  'ビール':  { body: '#C9871A', neck: '#8B5E0F', label: '#F5F0E8' },
  'その他':  { body: '#1A4A6B', neck: '#0F2E42', label: '#F5F0E8' },
};

export default function Bottle({ position, genre, index }: BottleProps) {
  const bodyRef = useRef<Mesh>(null);
  const colors = GENRE_COLORS[genre] ?? GENRE_COLORS['その他'];

  // 微妙なホバー感（ゆっくり浮遊）
  useFrame((state) => {
    if (bodyRef.current) {
      bodyRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 0.6 + index * 1.2) * 0.015;
    }
  });

  return (
    <group position={position}>
      {/* ボトル本体 */}
      <mesh ref={bodyRef}>
        <cylinderGeometry args={[0.065, 0.075, 0.55, 12]} />
        <meshStandardMaterial
          color={colors.body}
          roughness={0.15}
          metalness={0.1}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* 肩（本体とネックをつなぐ） */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.035, 0.065, 0.12, 12]} />
        <meshStandardMaterial color={colors.neck} roughness={0.2} />
      </mesh>

      {/* ネック */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.028, 0.035, 0.14, 12]} />
        <meshStandardMaterial color={colors.neck} roughness={0.2} />
      </mesh>

      {/* キャップ */}
      <mesh position={[0, 0.505, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.025, 12]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* ラベル（白い帯） */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.077, 0.077, 0.22, 12]} />
        <meshStandardMaterial color={colors.label} roughness={0.9} />
      </mesh>

      {/* ラベルのゴールドライン（上下） */}
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.008, 12]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.008, 12]} />
        <meshStandardMaterial color="#C9A96E" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}
