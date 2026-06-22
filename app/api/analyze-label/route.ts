import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mediaType } = await req.json()

    const response = await groq.chat.completions.create({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: `data:${mediaType};base64,${imageBase64}` },
            },
            {
              type: 'text',
              text: `このお酒のラベルを見て、以下のJSON形式で情報を返してください。
ラベルが読めない部分は推測で構いません。必ずJSONのみを返してください。

{
  "name": "銘柄名（例: 醸し人九平次）",
  "genre": "日本酒|ワイン|ウイスキー|焼酎|ビール|その他 のいずれか",
  "brewery": "蔵元・醸造元名",
  "region": "産地・地域（例: 愛知県、ボルドー）",
  "tags": ["味わいのタグを3〜5個（例: 辛口, フルーティー, 酸味豊か）"],
  "flavor": {
    "sweetness": 0〜5の数値（甘み）,
    "acidity": 0〜5の数値（酸味）,
    "bitterness": 0〜5の数値（苦み）,
    "richness": 0〜5の数値（濃厚さ）,
    "umami": 0〜5の数値（うまみ）
  },
  "memo": "このお酒の特徴を一言で（30文字以内）"
}`,
            },
          ],
        },
      ],
    })

    const text = response.choices[0].message.content ?? ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'ラベルの読み取りに失敗しました' }, { status: 400 })
    }

    return NextResponse.json(JSON.parse(jsonMatch[0]))
  } catch (error) {
    console.error('analyze-label error:', error)
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 })
  }
}
