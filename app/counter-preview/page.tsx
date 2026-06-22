"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Sake, SakeGenre } from "@/lib/types";

const IzakayaCounter = dynamic(() => import("@/components/IzakayaCounter"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 flex items-center justify-center">
      <p style={{ color: "#C9A96E" }}>3Dカウンターを読み込み中...</p>
    </div>
  ),
});

const GENRES: SakeGenre[] = ['日本酒', 'ワイン', 'ウイスキー', '焼酎', 'ビール', 'その他'];

function makeDummy(name: string, genre: SakeGenre, i: number): Sake {
  return {
    id: String(i),
    name,
    genre,
    brewery: 'テスト蔵',
    region: '東京',
    flavor: { sweetness: 3, acidity: 2, bitterness: 2, richness: 3, umami: 3 },
    tags: [],
    memo: '',
    createdAt: new Date().toISOString(),
  };
}

export default function CounterPreviewPage() {
  const [sakes, setSakes] = useState<Sake[]>([
    makeDummy('醸し人九平次', '日本酒', 0),
    makeDummy('シャトー・マルゴー', 'ワイン', 1),
    makeDummy('山崎12年', 'ウイスキー', 2),
  ]);

  const addBottle = (genre: SakeGenre) => {
    setSakes((prev) => [
      ...prev,
      makeDummy(`テスト ${prev.length + 1}`, genre, prev.length),
    ]);
  };

  const removeBottle = () => {
    setSakes((prev) => prev.slice(0, -1));
  };

  return (
    <div style={{ background: '#002B49', minHeight: '100vh', padding: '16px' }}>
      <h1
        style={{
          color: '#C9A96E',
          fontFamily: 'var(--font-noto-serif), serif',
          fontSize: '18px',
          textAlign: 'center',
          marginBottom: '8px',
        }}
      >
        3Dカウンター プレビュー
      </h1>
      <p style={{ color: '#8A9BAA', fontSize: '12px', textAlign: 'center', marginBottom: '16px' }}>
        現在 {sakes.length} 本のお酒
      </p>

      {/* 3Dカウンター */}
      <div
        style={{
          border: '1px solid rgba(201,169,110,0.3)',
          borderRadius: '12px',
          overflow: 'hidden',
          marginBottom: '24px',
          background: '#001A2E',
        }}
      >
        <IzakayaCounter sakes={sakes} />
      </div>

      {/* ボトル追加・削除ボタン */}
      <div style={{ marginBottom: '16px' }}>
        <p style={{ color: '#C9A96E', fontSize: '12px', marginBottom: '8px', fontFamily: 'var(--font-noto-serif), serif' }}>
          ジャンル別にボトルを追加してみてください
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => addBottle(g)}
              style={{
                background: 'rgba(201,169,110,0.15)',
                border: '1px solid #C9A96E',
                color: '#C9A96E',
                borderRadius: '6px',
                padding: '6px 12px',
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'var(--font-noto-serif), serif',
              }}
            >
              + {g}
            </button>
          ))}
        </div>
        <button
          onClick={removeBottle}
          disabled={sakes.length === 0}
          style={{
            background: 'rgba(255,80,80,0.1)',
            border: '1px solid rgba(255,80,80,0.4)',
            color: '#FF8080',
            borderRadius: '6px',
            padding: '6px 16px',
            fontSize: '13px',
            cursor: sakes.length === 0 ? 'not-allowed' : 'pointer',
            opacity: sakes.length === 0 ? 0.4 : 1,
          }}
        >
          最後のボトルを削除
        </button>
      </div>

      {/* ボトルリスト */}
      <div>
        {sakes.map((s, i) => (
          <div
            key={s.id}
            style={{
              background: '#003A62',
              border: '1px solid rgba(201,169,110,0.2)',
              borderRadius: '8px',
              padding: '8px 12px',
              marginBottom: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ color: '#F5F0E8', fontSize: '13px', fontFamily: 'var(--font-noto-serif), serif' }}>
              {i + 1}. {s.name}
            </span>
            <span
              style={{
                color: '#C9A96E',
                fontSize: '11px',
                background: 'rgba(201,169,110,0.15)',
                padding: '2px 8px',
                borderRadius: '4px',
              }}
            >
              {s.genre}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
