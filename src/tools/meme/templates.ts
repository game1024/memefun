import lizijuImage from '@/assets/memes/你们立字据.webp';

import type { MemeTemplate } from './types';

export const MEME_TEMPLATES: MemeTemplate[] = [
  {
    id: 'liziju',
    name: '你们立字据',
    description: '楼上喊话、楼下回应',
    image: lizijuImage,
    width: 1344,
    height: 758,
    fields: [
      {
        id: 'upstairsSpeech',
        label: '楼上的人说的话',
        hint: '例如：你们这些混蛋',
        defaultText: '你们这些混蛋',
        x: 76.79,
        y: 11.38,
        width: 24,
        fontSize: 48,
        fontWeight: 800,
        color: '#111111',
        lineHeight: 1.15,
        align: 'center',
        maxLength: 20,
      },
      {
        id: 'upstairsName',
        label: '楼上人背部名称',
        hint: '例如：产品经理',
        defaultText: '产品经理',
        x: 74.5,
        y: 59,
        width: 18,
        fontSize: 42,
        fontWeight: 800,
        color: '#111111',
        rotation: -6,
        lineHeight: 1.1,
        align: 'center',
        maxLength: 8,
      },
      {
        id: 'downstairsSpeech',
        label: '楼下的人说的话',
        hint: '例如：产品经理，快跳吧！',
        defaultText: '产品经理，快跳吧！\n我打赌你不敢跳',
        defaultRuns: [
          { text: '产品经理，快跳吧！\n' },
          { text: '我打赌你不敢跳', fontSize: 0.7, bold: false },
        ],
        x: 25.95,
        y: 41.88,
        width: 46,
        fontSize: 64,
        fontWeight: 800,
        color: '#111111',
        lineHeight: 1.15,
        align: 'center',
        maxLength: 40,
        multiline: true,
      },
      {
        id: 'downstairsCrowdName',
        label: '楼下人群名称',
        hint: '例如：设计、研发、运营、测试',
        defaultText: '设计、研发、运营、测试',
        x: 31.05,
        y: 81.4,
        width: 36,
        fontSize: 40,
        fontWeight: 800,
        color: '#111111',
        strokeColor: '#ffffff',
        strokeWidth: 12,
        lineHeight: 1.1,
        align: 'center',
        maxLength: 20,
      },
    ],
  },
];

export const DEFAULT_MEME_TEMPLATE_ID = MEME_TEMPLATES[0]!.id;

export function getMemeTemplate(id: string): MemeTemplate {
  return MEME_TEMPLATES.find((template) => template.id === id) ?? MEME_TEMPLATES[0]!;
}
