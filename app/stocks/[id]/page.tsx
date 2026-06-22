"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { getSakeById, deleteSake } from "@/lib/storage";
import { Sake, FlavorProfile } from "@/lib/types";

const FLAVOR_LABELS: Record<keyof FlavorProfile, string> = {
  sweetness: '甘み',
  acidity: '酸味',
  bitterness: '苦み',
  richness: '濃厚さ',
  umami: 'うまみ',
};

export default function SakeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [sake, setSake] = useState<Sake | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const s = getSakeById(id);
    if (!s) router.push('/');
    else setSake(s);
  }, [id, router]);

  if (!sake) return null;

  const radarData = (Object.keys(sake.flavor) as (keyof FlavorProfile)[]).map((key) => ({
    subject: FLAVOR_LABELS[key],
    value: sake.flavor[key],
    fullMark: 5,
  }));

  const handleDelete = () => {
    deleteSake(sake.id);
    router.push('/');
  };

  return (
    <div style={{ padding: '16px', maxWidth: '480px', margin: '0 auto' }}>
      {/* ヘッダー */}
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#8A9BAA', cursor: 'pointer', marginBottom: '8px', padding: 0 }}>
          ← 戻る
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ color: '#C9A96E', fontSize: '11px', fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.1em' }}>
              {sake.genre}
            </span>
            <h1 style={{ color: '#F5F0E8', fontFamily: 'var(--font-noto-serif), serif', fontSize: '22px', margin: '4px 0 0' }}>
              {sake.name}
            </h1>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            style={{ background: 'none', border: 'none', color: '#8A9BAA', cursor: 'pointer', padding: '4px' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </button>
        </div>
        <div className="divider-gold" style={{ marginTop: '12px' }} />
      </div>

      {/* ラベル写真 */}
      {sake.imageBase64 && (
        <img
          src={sake.imageBase64}
          alt={sake.name}
          style={{ width: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: '10px', marginBottom: '20px', border: '1px solid rgba(201,169,110,0.2)' }}
        />
      )}

      {/* 産地・蔵元 */}
      <div style={{ background: '#003A62', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '14px', marginBottom: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {sake.brewery && (
            <div>
              <p style={{ color: '#8A9BAA', fontSize: '11px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif' }}>蔵元・醸造元</p>
              <p style={{ color: '#F5F0E8', fontSize: '14px', margin: 0, fontFamily: 'var(--font-noto-serif), serif' }}>{sake.brewery}</p>
            </div>
          )}
          {sake.region && (
            <div>
              <p style={{ color: '#8A9BAA', fontSize: '11px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif' }}>産地</p>
              <p style={{ color: '#F5F0E8', fontSize: '14px', margin: 0, fontFamily: 'var(--font-noto-serif), serif' }}>{sake.region}</p>
            </div>
          )}
        </div>
      </div>

      {/* タグ */}
      {sake.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
          {sake.tags.map((t) => (
            <span
              key={t}
              style={{
                background: 'rgba(201,169,110,0.12)', border: '1px solid rgba(201,169,110,0.35)',
                color: '#C9A96E', borderRadius: '14px', padding: '4px 12px', fontSize: '12px',
                fontFamily: 'var(--font-noto-serif), serif',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* レーダーチャート */}
      <div style={{ background: '#003A62', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
        <p style={{ color: '#C9A96E', fontSize: '12px', margin: '0 0 12px', fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.08em' }}>
          味わいプロフィール
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(201,169,110,0.2)" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#8A9BAA', fontSize: 11, fontFamily: 'var(--font-noto-serif), serif' }}
            />
            <Radar
              name={sake.name}
              dataKey="value"
              stroke="#C9A96E"
              fill="#C9A96E"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* メモ */}
      {sake.memo && (
        <div style={{ background: '#003A62', border: '1px solid rgba(201,169,110,0.2)', borderRadius: '10px', padding: '14px', marginBottom: '24px' }}>
          <p style={{ color: '#8A9BAA', fontSize: '11px', margin: '0 0 6px', fontFamily: 'var(--font-noto-serif), serif' }}>直感メモ</p>
          <p style={{ color: '#F5F0E8', fontSize: '14px', margin: 0, fontFamily: 'var(--font-noto-serif), serif', lineHeight: '1.6' }}>
            {sake.memo}
          </p>
        </div>
      )}

      {/* 削除確認モーダル */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '24px',
        }}>
          <div style={{ background: '#003A62', border: '1px solid rgba(201,169,110,0.3)', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '320px' }}>
            <h3 style={{ color: '#F5F0E8', fontFamily: 'var(--font-noto-serif), serif', margin: '0 0 8px' }}>削除しますか？</h3>
            <p style={{ color: '#8A9BAA', fontSize: '13px', margin: '0 0 20px', fontFamily: 'var(--font-noto-serif), serif' }}>
              「{sake.name}」をストックから削除します。この操作は元に戻せません。
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowDeleteConfirm(false)} style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid #8A9BAA', color: '#8A9BAA', borderRadius: '8px', cursor: 'pointer', fontFamily: 'var(--font-noto-serif), serif' }}>
                キャンセル
              </button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '12px', background: '#8B1A1A', border: 'none', color: '#F5F0E8', borderRadius: '8px', cursor: 'pointer', fontFamily: 'var(--font-noto-serif), serif' }}>
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
