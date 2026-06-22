"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveRestaurant, generateId, getRestaurants } from "@/lib/storage";
import { Restaurant } from "@/lib/types";
import Link from "next/link";

export default function RestaurantRegisterPage() {
  const router = useRouter();
  const existing = getRestaurants();

  const [form, setForm] = useState({ name: '', dish: '', dishFeatures: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (!form.name || !form.dish) return;
    setSaving(true);
    const restaurant: Restaurant = {
      ...form,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    saveRestaurant(restaurant);
    router.push('/pairing');
  };

  return (
    <div style={{ padding: '16px', maxWidth: '480px', margin: '0 auto' }}>
      {/* ヘッダー */}
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#8A9BAA', cursor: 'pointer', marginBottom: '8px', padding: 0 }}>
          ← 戻る
        </button>
        <h1 style={{ color: '#C9A96E', fontFamily: 'var(--font-noto-serif), serif', fontSize: '20px', margin: 0 }}>
          飲食店・料理を登録する
        </h1>
        <p style={{ color: '#8A9BAA', fontSize: '12px', margin: '6px 0 0', fontFamily: 'var(--font-noto-serif), serif' }}>
          ペアリングしたい料理の情報を入力してください
        </p>
        <div className="divider-gold" style={{ marginTop: '12px' }} />
      </div>

      {/* フォーム */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
        <Field label="店名 *">
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="例: 鮨 さいとう、ビストロ〇〇"
            style={inputStyle}
          />
        </Field>

        <Field label="料理名 *">
          <input
            value={form.dish}
            onChange={(e) => setForm((p) => ({ ...p, dish: e.target.value }))}
            placeholder="例: 大トロ、鴨のロースト"
            style={inputStyle}
          />
        </Field>

        <Field label="料理の特徴">
          <textarea
            value={form.dishFeatures}
            onChange={(e) => setForm((p) => ({ ...p, dishFeatures: e.target.value }))}
            placeholder="例: 醤油ベースの濃い味付け、脂がのった旨味、少し甘みがある"
            rows={4}
            style={{ ...inputStyle, resize: 'none' }}
          />
          <p style={{ color: '#8A9BAA', fontSize: '11px', margin: '4px 0 0' }}>
            素材・味付け・温度など。詳しく書くほどAIの解説が精度よくなります
          </p>
        </Field>
      </div>

      <button
        onClick={handleSave}
        disabled={!form.name || !form.dish || saving}
        style={{
          width: '100%',
          padding: '16px',
          background: (form.name && form.dish) ? '#C9A96E' : 'rgba(201,169,110,0.3)',
          color: '#002B49',
          border: 'none',
          borderRadius: '10px',
          fontSize: '16px',
          fontWeight: 700,
          fontFamily: 'var(--font-noto-serif), serif',
          cursor: (form.name && form.dish) ? 'pointer' : 'not-allowed',
          marginBottom: '24px',
        }}
      >
        {saving ? '保存中...' : '登録してペアリングへ'}
      </button>

      {/* 登録済み一覧 */}
      {existing.length > 0 && (
        <div>
          <p style={{ color: '#8A9BAA', fontSize: '12px', marginBottom: '12px', fontFamily: 'var(--font-noto-serif), serif' }}>
            登録済みの料理（{existing.length}件）
          </p>
          {existing.map((r) => (
            <Link key={r.id} href="/pairing" style={{ textDecoration: 'none' }}>
              <div style={{
                background: '#003A62', border: '1px solid rgba(201,169,110,0.15)',
                borderRadius: '8px', padding: '10px 12px', marginBottom: '8px',
              }}>
                <p style={{ color: '#F5F0E8', fontSize: '13px', margin: '0 0 2px', fontFamily: 'var(--font-noto-serif), serif' }}>
                  {r.dish}
                </p>
                <p style={{ color: '#8A9BAA', fontSize: '11px', margin: 0 }}>{r.name}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#003A62',
  border: '1px solid rgba(201,169,110,0.25)',
  borderRadius: '8px',
  padding: '10px 12px',
  color: '#F5F0E8',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'var(--font-noto-serif), serif',
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ color: '#8A9BAA', fontSize: '12px', display: 'block', marginBottom: '6px', fontFamily: 'var(--font-noto-serif), serif' }}>
        {label}
      </label>
      {children}
    </div>
  );
}
