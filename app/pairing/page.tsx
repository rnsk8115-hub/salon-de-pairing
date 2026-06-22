"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getSakes, getRestaurants, savePairing, generateId } from "@/lib/storage";
import { Sake, Restaurant, Pairing } from "@/lib/types";

export default function PairingPage() {
  const [sakes, setSakes] = useState<Sake[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedSake, setSelectedSake] = useState<Sake | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [pairingType, setPairingType] = useState<'実食' | '妄想'>('実食');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSakes(getSakes());
    setRestaurants(getRestaurants());
  }, []);

  const handleGenerate = async () => {
    if (!selectedSake || !selectedRestaurant) return;
    setGenerating(true);
    setResult('');
    setSaved(false);

    try {
      const res = await fetch('/api/generate-pairing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sake: selectedSake,
          restaurant: selectedRestaurant,
          pairingType,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data.comment);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = () => {
    if (!selectedSake || !selectedRestaurant || !result) return;
    const pairing: Pairing = {
      id: generateId(),
      sakeId: selectedSake.id,
      restaurantId: selectedRestaurant.id,
      type: pairingType,
      aiComment: result,
      createdAt: new Date().toISOString(),
    };
    savePairing(pairing);
    setSaved(true);
  };

  const canGenerate = selectedSake && selectedRestaurant;

  return (
    <div style={{ padding: '16px', maxWidth: '480px', margin: '0 auto' }}>
      {/* ヘッダー */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: '#C9A96E', fontFamily: 'var(--font-noto-serif), serif', fontSize: '20px', margin: '0 0 4px' }}>
          ペアリングを構築する
        </h1>
        <p style={{ color: '#8A9BAA', fontSize: '12px', margin: 0, fontFamily: 'var(--font-noto-serif), serif' }}>
          お酒と料理を選んでAIに解説させてください
        </p>
        <div className="divider-gold" style={{ marginTop: '12px' }} />
      </div>

      {/* お酒を選ぶ */}
      <Section title="お酒を選ぶ">
        {sakes.length === 0 ? (
          <EmptyPrompt href="/stocks/register" label="お酒を登録してください" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sakes.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSake(s)}
                style={{
                  textAlign: 'left', padding: '12px', borderRadius: '8px', cursor: 'pointer',
                  background: selectedSake?.id === s.id ? 'rgba(201,169,110,0.15)' : '#003A62',
                  border: selectedSake?.id === s.id ? '1px solid #C9A96E' : '1px solid rgba(201,169,110,0.15)',
                  transition: 'all 0.15s',
                }}
              >
                <p style={{ color: '#F5F0E8', fontSize: '14px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif' }}>
                  {s.name}
                </p>
                <p style={{ color: '#8A9BAA', fontSize: '11px', margin: 0 }}>
                  {s.genre} · {s.region || s.brewery}
                </p>
              </button>
            ))}
          </div>
        )}
      </Section>

      {/* 料理を選ぶ */}
      <Section title="料理を選ぶ">
        {restaurants.length === 0 ? (
          <EmptyPrompt href="/restaurants/register" label="飲食店・料理を登録してください" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {restaurants.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRestaurant(r)}
                style={{
                  textAlign: 'left', padding: '12px', borderRadius: '8px', cursor: 'pointer',
                  background: selectedRestaurant?.id === r.id ? 'rgba(201,169,110,0.15)' : '#003A62',
                  border: selectedRestaurant?.id === r.id ? '1px solid #C9A96E' : '1px solid rgba(201,169,110,0.15)',
                  transition: 'all 0.15s',
                }}
              >
                <p style={{ color: '#F5F0E8', fontSize: '14px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif' }}>
                  {r.dish}
                </p>
                <p style={{ color: '#8A9BAA', fontSize: '11px', margin: 0 }}>{r.name}</p>
              </button>
            ))}
            <Link href="/restaurants/register" style={{ textDecoration: 'none' }}>
              <div style={{ padding: '10px', border: '1px dashed rgba(201,169,110,0.3)', borderRadius: '8px', textAlign: 'center', color: '#8A9BAA', fontSize: '13px', fontFamily: 'var(--font-noto-serif), serif' }}>
                + 新しい料理を登録
              </div>
            </Link>
          </div>
        )}
      </Section>

      {/* ペアリングの種類 */}
      <Section title="ペアリングの種類">
        <div style={{ display: 'flex', gap: '10px' }}>
          {(['実食', '妄想'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setPairingType(type)}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px', cursor: 'pointer',
                background: pairingType === type ? 'rgba(201,169,110,0.15)' : '#003A62',
                border: pairingType === type ? '1px solid #C9A96E' : '1px solid rgba(201,169,110,0.15)',
                color: pairingType === type ? '#C9A96E' : '#8A9BAA',
                fontFamily: 'var(--font-noto-serif), serif',
                fontSize: '14px',
                transition: 'all 0.15s',
              }}
            >
              {type === '実食' ? '実食ペアリング' : '妄想ペアリング'}
              <p style={{ fontSize: '10px', margin: '4px 0 0', color: pairingType === type ? '#C9A96E' : '#8A9BAA', opacity: 0.8 }}>
                {type === '実食' ? '実際に合わせた' : 'あの酒があれば…'}
              </p>
            </button>
          ))}
        </div>
      </Section>

      {/* 生成ボタン */}
      <button
        onClick={handleGenerate}
        disabled={!canGenerate || generating}
        style={{
          width: '100%', padding: '16px', marginBottom: '24px',
          background: canGenerate ? '#C9A96E' : 'rgba(201,169,110,0.3)',
          color: '#002B49', border: 'none', borderRadius: '10px',
          fontSize: '16px', fontWeight: 700,
          fontFamily: 'var(--font-noto-serif), serif',
          cursor: canGenerate ? 'pointer' : 'not-allowed',
        }}
      >
        {generating ? (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #002B49', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            AIが解説を生成中...
          </span>
        ) : '知的ペアリング解説を生成する'}
      </button>

      {/* 生成結果 */}
      {result && (
        <div style={{
          background: '#003A62', border: '1px solid rgba(201,169,110,0.4)',
          borderRadius: '12px', padding: '20px', marginBottom: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#C9A96E' }} />
            <p style={{ color: '#C9A96E', fontSize: '11px', margin: 0, fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.1em' }}>
              AIペアリング解説
            </p>
          </div>
          <p style={{ color: '#F5F0E8', fontSize: '15px', margin: '0 0 16px', fontFamily: 'var(--font-noto-serif), serif', lineHeight: '1.8', letterSpacing: '0.03em' }}>
            {result}
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleGenerate}
              style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid rgba(201,169,110,0.3)', color: '#8A9BAA', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontFamily: 'var(--font-noto-serif), serif' }}
            >
              再生成
            </button>
            <button
              onClick={handleSave}
              disabled={saved}
              style={{
                flex: 1, padding: '10px', background: saved ? 'rgba(201,169,110,0.2)' : '#C9A96E',
                color: saved ? '#C9A96E' : '#002B49', border: saved ? '1px solid #C9A96E' : 'none',
                borderRadius: '8px', cursor: saved ? 'default' : 'pointer',
                fontSize: '13px', fontWeight: 700, fontFamily: 'var(--font-noto-serif), serif',
              }}
            >
              {saved ? '保存済み' : '保存する'}
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '24px' }}>
      <p style={{ color: '#C9A96E', fontSize: '12px', margin: '0 0 10px', fontFamily: 'var(--font-noto-serif), serif', letterSpacing: '0.08em' }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function EmptyPrompt({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      <div style={{
        border: '1px dashed rgba(201,169,110,0.3)', borderRadius: '8px',
        padding: '16px', textAlign: 'center', color: '#C9A96E',
        fontSize: '13px', fontFamily: 'var(--font-noto-serif), serif',
      }}>
        + {label}
      </div>
    </Link>
  );
}
