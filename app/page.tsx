"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getSakes } from "@/lib/storage";
import { Sake } from "@/lib/types";

const IzakayaCounter = dynamic(() => import("@/components/IzakayaCounter"), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '32px', height: '32px', border: '2px solid #C9A96E', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 8px' }} />
        <p style={{ color: '#C9A96E', fontSize: '12px', fontFamily: 'var(--font-noto-serif), serif' }}>カウンターを準備中...</p>
      </div>
    </div>
  ),
});

const GENRE_COLORS: Record<string, string> = {
  '日本酒': '#2D5A27',
  'ワイン': '#6B1A1A',
  'ウイスキー': '#8B6914',
  '焼酎': '#3D3D3D',
  'ビール': '#C9871A',
  'その他': '#1A4A6B',
};

export default function HomePage() {
  const [sakes, setSakes] = useState<Sake[]>([]);

  useEffect(() => {
    setSakes(getSakes());
  }, []);

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto' }}>
      {/* タイトルヘッダー */}
      <div style={{ padding: '20px 16px 0', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <p style={{ color: '#8A9BAA', fontSize: '10px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.15em' }}>
            SALON DE PAIRING
          </p>
          <h1 style={{ color: '#C9A96E', fontFamily: 'var(--font-noto-serif), serif', fontSize: '22px', margin: 0 }}>
            マイ・カウンター
          </h1>
        </div>
        <p style={{ color: '#8A9BAA', fontSize: '12px', margin: 0 }}>
          {sakes.length} <span style={{ fontFamily: 'var(--font-noto-serif), serif', fontSize: '10px' }}>本</span>
        </p>
      </div>

      {/* 3Dカウンター */}
      <div style={{
        margin: '12px 0',
        background: 'linear-gradient(to bottom, #001A2E, #002B49)',
        borderBottom: '1px solid rgba(201,169,110,0.15)',
      }}>
        <IzakayaCounter sakes={sakes} />

        {sakes.length === 0 && (
          <div style={{ padding: '0 16px 16px', textAlign: 'center' }}>
            <p style={{ color: '#8A9BAA', fontSize: '13px', fontFamily: 'var(--font-noto-serif), serif', lineHeight: '1.7', margin: 0 }}>
              お酒を登録するとカウンターに<br />ボトルが並んでいきます
            </p>
          </div>
        )}
      </div>

      {/* ストック一覧 */}
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <p style={{ color: '#C9A96E', fontSize: '12px', margin: 0, fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.08em' }}>
            ストック・アーカイブ
          </p>
          <Link href="/stocks/register" style={{ textDecoration: 'none' }}>
            <span style={{
              color: '#002B49', background: '#C9A96E', borderRadius: '6px',
              padding: '4px 12px', fontSize: '12px', fontWeight: 700,
              fontFamily: 'var(--font-noto-serif), serif',
            }}>
              + 追加
            </span>
          </Link>
        </div>

        {sakes.length === 0 ? (
          <Link href="/stocks/register" style={{ textDecoration: 'none' }}>
            <div style={{
              border: '1px dashed rgba(201,169,110,0.3)', borderRadius: '12px',
              padding: '32px 16px', textAlign: 'center',
            }}>
              <p style={{ color: '#C9A96E', fontSize: '15px', fontFamily: 'var(--font-noto-serif), serif', margin: '0 0 8px' }}>
                最初のお酒を登録する
              </p>
              <p style={{ color: '#8A9BAA', fontSize: '12px', margin: 0, fontFamily: 'var(--font-noto-serif), serif' }}>
                ラベルを撮影するだけで自動入力されます
              </p>
            </div>
          </Link>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sakes.map((sake) => (
              <Link key={sake.id} href={`/stocks/${sake.id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: '#003A62',
                  border: '1px solid rgba(201,169,110,0.15)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  <div style={{
                    width: '8px', minWidth: '8px', height: '48px', borderRadius: '4px',
                    background: GENRE_COLORS[sake.genre] ?? '#1A4A6B',
                  }} />

                  <div style={{
                    width: '44px', height: '44px', borderRadius: '6px', overflow: 'hidden',
                    background: '#002B49', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid rgba(201,169,110,0.2)',
                  }}>
                    {sake.imageBase64 ? (
                      <img src={sake.imageBase64} alt={sake.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ color: '#C9A96E', fontSize: '10px', fontFamily: 'var(--font-noto-serif), serif', textAlign: 'center', lineHeight: '1.2', padding: '2px' }}>
                        {sake.genre.slice(0, 2)}
                      </span>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#F5F0E8', fontSize: '14px', margin: '0 0 3px', fontFamily: 'var(--font-noto-serif), serif', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {sake.name}
                    </p>
                    <p style={{ color: '#8A9BAA', fontSize: '11px', margin: '0 0 5px' }}>
                      {sake.brewery}{sake.region && ` · ${sake.region}`}
                    </p>
                    {sake.tags.length > 0 && (
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {sake.tags.slice(0, 3).map((t) => (
                          <span key={t} style={{
                            background: 'rgba(201,169,110,0.1)', border: '1px solid rgba(201,169,110,0.25)',
                            color: '#C9A96E', borderRadius: '10px', padding: '2px 7px', fontSize: '10px',
                            fontFamily: 'var(--font-noto-serif), serif',
                          }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A9BAA" strokeWidth="1.8" strokeLinecap="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
