import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { sake, restaurant, pairingType } = await req.json()

    const typeText = pairingType === '実食'
      ? `実際にこの組み合わせで飲み食いした体験`
      : `「もしあの酒があれば…」という妄想ペアリング`

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 512,
      messages: [
        {
          role: 'system',
          content: `あなたは知性とセンスを兼ね備えた日本の利き酒師です。
お酒と料理のペアリングについて、科学的根拠を持ちながら、詩的で品のある日本語で語れます。
「ただの詳しい人」ではなく、「この人と飲みたい」と思わせる語り口を持ちます。
バーや酒席で自然に使える、140〜250文字の知的な解説文を生成してください。`,
        },
        {
          role: 'user',
          content: `以下の組み合わせについてペアリング解説を生成してください。

【お酒】
- 銘柄: ${sake.name}
- ジャンル: ${sake.genre}
- 蔵元・産地: ${sake.brewery}（${sake.region}）
- 味わいの特徴: ${sake.tags.join('、')}
- メモ: ${sake.memo}

【料理・飲食店】
- 店名: ${restaurant.name}
- 料理名: ${restaurant.dish}
- 料理の特徴: ${restaurant.dishFeatures}

【ペアリングの種類】${typeText}

上記をもとに、酒席で相手に自慢できる知的な解説文を140〜250文字で書いてください。
科学的な根拠（うまみ、酸、脂肪の相互作用など）と詩的な表現を織り交ぜてください。`,
        },
      ],
    })

    const comment = response.choices[0].message.content?.trim() ?? ''
    return NextResponse.json({ comment })
  } catch (error) {
    console.error('generate-pairing error:', error)
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 })
  }
}
