"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { compressImage, saveSake, generateId } from "@/lib/storage";
import { Sake, SakeGenre, FlavorProfile } from "@/lib/types";

const GENRES: SakeGenre[] = ['日本酒', 'ワイン', 'ウイスキー', '焼酎', 'ビール', 'その他'];

const DEFAULT_FLAVOR: FlavorProfile = {
  sweetness: 3,
  acidity: 2,
  bitterness: 2,
  richness: 3,
  umami: 3,
};

const FLAVOR_LABELS: Record<keyof FlavorProfile, string> = {
  sweetness: '甘み',
  acidity:   '酸味',
  bitterness:'苦み',
  richness:  '濃厚さ',
  umami:     'うまみ',
};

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
  boxSizing: 'border-box',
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

export default function StockRegisterPage() {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [imageBase64, setImageBase64] = useState('');
  const [saving, setSaving]           = useState(false);
  const [tagInput, setTagInput]       = useState('');

  const [form, setForm] = useState<Omit<Sake, 'id' | 'createdAt' | 'imageBase64'>>({
    name: '',
    genre: '日本酒',
    brewery: '',
    region: '',
    flavor: DEFAULT_FLAVOR,
    tags: [],
    memo: '',
  });

  const handlePhoto = async (file: File) => {
    const compressed = await compressImage(file);
    setImageBase64(compressed);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      setForm((p) => ({ ...p, tags: [...p.tags, t] }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) =>
    setForm((p) => ({ ...p, tags: p.tags.filter((t) => t !== tag) }));

  const handleSave = () => {
    if (!form.name || saving) return;
    setSaving(true);
    saveSake({
      ...form,
      id: generateId(),
      imageBase64: imageBase64 || undefined,
      createdAt: new Date().toISOString(),
    });
    router.push('/');
  };

  return (
    <div style={{ padding: '16px', maxWidth: '480px', margin: '0 auto', paddingBottom: '100px' }}>
      {/* ヘッダー */}
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#8A9BAA', cursor: 'pointer', marginBottom: '8px', padding: 0 }}>
          ← 戻る
        </button>
        <h1 style={{ color: '#C9A96E', fontFamily: 'var(--font-noto-serif), serif', fontSize: '20px', margin: 0 }}>
          お酒を登録する
        </h1>
        <div className="divider-gold" style={{ marginTop: '12px' }} />
      </div>

      {/* 写真（保管用） */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ color: '#8A9BAA', fontSize: '12px', display: 'block', marginBottom: '8px', fontFamily: 'var(--font-noto-serif), serif' }}>
          ラベル写真（保管用）
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhoto(f); }}
        />
        {imageBase64 ? (
          <div>
            <img
              src={imageBase64}
              alt="ラベル"
              style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(201,169,110,0.3)' }}
            />
            <button
              onClick={() => fileRef.current?.click()}
              style={{ marginTop: '8px', background: 'none', border: '1px solid #8A9BAA', color: '#8A9BAA', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', cursor: 'pointer', width: '100%' }}
            >
              写真を撮り直す
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              width: '100%', height: '120px', background: '#003A62',
              border: '2px dashed rgba(201,169,110,0.35)', borderRadius: '12px',
              color: '#C9A96E', cursor: 'pointer', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span style={{ fontFamily: 'var(--font-noto-serif), serif', fontSize: '13px' }}>
              ラベルを撮影 / ライブラリから選択
            </span>
          </button>
        )}
      </div>

      {/* フォーム */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

        <Field label="銘柄名 *">
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="例: 醸し人九平次"
            style={inputStyle}
          />
        </Field>

        <Field label="ジャンル">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {GENRES.map((g) => (
              <button
                key={g}
                onClick={() => setForm((p) => ({ ...p, genre: g }))}
                style={{
                  padding: '6px 14px', borderRadius: '20px', fontSize: '13px', cursor: 'pointer',
                  border: form.genre === g ? '1px solid #C9A96E' : '1px solid rgba(201,169,110,0.25)',
                  background: form.genre === g ? 'rgba(201,169,110,0.2)' : 'transparent',
                  color: form.genre === g ? '#C9A96E' : '#8A9BAA',
                  fontFamily: 'var(--font-noto-serif), serif',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Field label="蔵元・醸造元">
            <input
              value={form.brewery}
              onChange={(e) => setForm((p) => ({ ...p, brewery: e.target.value }))}
              placeholder="例: 萬乗醸造"
              style={inputStyle}
            />
          </Field>
          <Field label="産地">
            <input
              value={form.region}
              onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
              placeholder="例: 愛知県"
              style={inputStyle}
            />
          </Field>
        </div>

        <Field label="味わいタグ">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTag()}
              placeholder="例: 辛口、フルーティー"
              style={{ ...inputStyle, flex: 1 }}
            />
            <button
              onClick={addTag}
              style={{ background: 'rgba(201,169,110,0.2)', border: '1px solid #C9A96E', color: '#C9A96E', borderRadius: '6px', padding: '0 14px', cursor: 'pointer', fontSize: '20px', flexShrink: 0 }}
            >
              +
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {form.tags.map((t) => (
              <span
                key={t}
                onClick={() => removeTag(t)}
                style={{
                  background: 'rgba(201,169,110,0.15)', border: '1px solid rgba(201,169,110,0.4)',
                  color: '#C9A96E', borderRadius: '14px', padding: '4px 10px', fontSize: '12px',
                  cursor: 'pointer', fontFamily: 'var(--font-noto-serif), serif',
                }}
              >
                {t} ×
              </span>
            ))}
          </div>
        </Field>

        <Field label="メモ">
          <textarea
            value={form.memo}
            onChange={(e) => setForm((p) => ({ ...p, memo: e.target.value }))}
            placeholder="飲んだ時の印象、合わせたい料理など"
            rows={3}
            style={{ ...inputStyle, resize: 'none' }}
          />
        </Field>

        {/* 味わいプロフィール */}
        <div>
          <p style={{ color: '#8A9BAA', fontSize: '12px', marginBottom: '12px', fontFamily: 'var(--font-noto-serif), serif' }}>
            味わいプロフィール
          </p>
          {(Object.keys(form.flavor) as (keyof FlavorProfile)[]).map((key) => (
            <div key={key} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#F5F0E8', fontSize: '12px', fontFamily: 'var(--font-noto-serif), serif' }}>
                  {FLAVOR_LABELS[key]}
                </span>
                <span style={{ color: '#C9A96E', fontSize: '12px' }}>{form.flavor[key]}</span>
              </div>
              <input
                type="range"
                min={0} max={5} step={1}
                value={form.flavor[key]}
                onChange={(e) => setForm((p) => ({ ...p, flavor: { ...p.flavor, [key]: Number(e.target.value) } }))}
                style={{ width: '100%', accentColor: '#C9A96E' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 保存ボタン */}
      <button
        onClick={handleSave}
        disabled={!form.name || saving}
        style={{
          marginTop: '32px',
          width: '100%',
          padding: '16px',
          background: form.name ? '#C9A96E' : 'rgba(201,169,110,0.3)',
          color: '#002B49',
          border: 'none',
          borderRadius: '10px',
          fontSize: '16px',
          fontWeight: 700,
          fontFamily: 'var(--font-noto-serif), serif',
          cursor: form.name ? 'pointer' : 'not-allowed',
        }}
      >
        {saving ? '保存中...' : 'ストックに追加する'}
      </button>
    </div>
  );
}
