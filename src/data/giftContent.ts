export type SkinId = 'reveal' | 'feast' | 'starlight' | 'disguise';

export interface CharacterSkin {
  id: SkinId;
  name: string;
  subtitle: string;
  image: string;
  unlockAtTaps: number;
  unlockHint: string;
  particleSet: string[];
  accentColor: string;
  avatarAdjust: {
    offsetX: number;
    offsetY: number;
    scale: number;
    shadowY: number;
    shadowWidth: number;
    shadowAlphaScale: number;
  };
}

export interface FortuneItem {
  id: string;
  tag: string;
  text: string;
  lensIcon: 'helix' | 'star' | 'compass' | 'wand' | 'feast' | 'sheep';
}

export const CHARACTER_SKINS: CharacterSkin[] = [
  {
    id: 'reveal',
    name: '披羊皮本尊',
    subtitle: '掀开羊皮兜帽，咧嘴露牙就是羊年本色',
    image: './assets/sheep-reveal.webp',
    unlockAtTaps: 0,
    unlockHint: '已拆封',
    particleSet: ['✨', '🐑', '🧧', '💛'],
    accentColor: '#C73E32',
    avatarAdjust: {
      offsetX: 34,
      offsetY: 22,
      scale: 0.85,
      shadowY: 0.805,
      shadowWidth: 215,
      shadowAlphaScale: 0.65,
    },
  },
  {
    id: 'feast',
    name: '羊气美食家',
    subtitle: '手握糖葫芦与金元宝，热腾腾的好味道全收入囊中',
    image: './assets/sheep-feast.webp',
    unlockAtTaps: 2,
    unlockHint: '再戳戳田鼠解锁',
    particleSet: ['🍡', '🥟', '✨', '🏮'],
    accentColor: '#C73E32',
    avatarAdjust: {
      offsetX: 48,
      offsetY: 14,
      scale: 0.84,
      shadowY: 0.835,
      shadowWidth: 225,
      shadowAlphaScale: 0.85,
    },
  },
  {
    id: 'starlight',
    name: '星空魔法师',
    subtitle: '窝在羊毛云朵里望星挥杖，松弛感拉满的隐藏款',
    image: './assets/sheep-starlight.webp',
    unlockAtTaps: 4,
    unlockHint: '多互动几下解锁隐藏款',
    particleSet: ['⭐', '🪄', '🌌', '🧬'],
    accentColor: '#364A73',
    avatarAdjust: {
      offsetX: 30,
      offsetY: 6,
      scale: 0.84,
      shadowY: 0.855,
      shadowWidth: 240,
      shadowAlphaScale: 0.85,
    },
  },
  {
    id: 'disguise',
    name: '白羊伪装态',
    subtitle: '假装是一只普通小白羊，但墨镜已经出卖了气质',
    image: './assets/sheep-disguise.webp',
    unlockAtTaps: 0,
    unlockHint: '随时可切换',
    particleSet: ['🐑', '☁️', '🕶️', '✨'],
    accentColor: '#8B7355',
    avatarAdjust: {
      offsetX: 0,
      offsetY: 10,
      scale: 0.82,
      shadowY: 0.85,
      shadowWidth: 220,
      shadowAlphaScale: 0.8,
    },
  },
];

export const FORTUNE_LIST: FortuneItem[] = [
  {
    id: 'dna',
    tag: '生命科学签',
    text: 'DNA 双螺旋已重新编译：2027 烦恼转录终止，快乐高水平表达。',
    lensIcon: 'helix',
  },
  {
    id: 'feast',
    tag: '寻味食光签',
    text: '丁未年胃口常开：所遇皆好菜，夜宵无负担，每一顿都吃得眉开眼笑。',
    lensIcon: 'feast',
  },
  {
    id: 'star',
    tag: '晴夜观星签',
    text: '抬头总有清澈夜空：不必苦等流星，你眼里的光本身就足够明亮。',
    lensIcon: 'star',
  },
  {
    id: 'voyage',
    tag: '梅丽号启航签',
    text: '2027 羊年乘着黄金梅丽号再出发：新世界风平浪静，大口吃肉，满载宝藏。',
    lensIcon: 'compass',
  },
  {
    id: 'magic',
    tag: '星光魔法签',
    text: '念一句“荧光闪烁”：愿你 2027 的寻常日子里，总有一点刚刚好的小魔法。',
    lensIcon: 'wand',
  },
  {
    id: 'gene',
    tag: '显性好运签',
    text: '经镜检确认，田鼠先生携带“2027 羊年松弛感与好运气”纯合显性基因。',
    lensIcon: 'helix',
  },
  {
    id: 'sheep',
    tag: '丁未贺岁签',
    text: '披上羊皮装酷，掀开帽子大笑：2027 羊眉吐气，“鼠”你最羊气。',
    lensIcon: 'sheep',
  },
  {
    id: 'daily',
    tag: '岁暖安康签',
    text: '讲台从容，生活尽兴，愿这一年有好茶、好饭、好觉，还有好风景。',
    lensIcon: 'star',
  },
];

export const NEW_YEAR_LETTER = {
  salutation: '亲爱的田鼠先生：',
  paragraphs: [
    '2027 丁未羊年将至，把这只披着羊皮装酷的圆滚滚田鼠装进限定盲盒，当作今年的新春小礼送给你。',
    '新的一年，祝你在三尺讲台之外，依然保有对万千生命的好奇与松弛；祝你每一次仰望都遇上清澈的晴朗星空，像驶向新世界般自在无畏，也祝你尝遍世间热气腾腾的好味道。',
    '不用刻意迎合喧嚣，保持自己的航向和节奏就好。愿你这一年乘风破浪、顺遂安康、喜气洋洋，永远像这只田鼠一样，戴着墨镜也藏不住咧嘴大笑的开心。',
    '丁未新春大吉，万事胜意。',
  ],
  signature: '柯柯',
  dateLabel: '2027 丁未羊年新春',
};

export interface AvatarBackdropOption {
  id: 'paper' | 'vermilion' | 'starlight';
  label: string;
  bgStart: string;
  bgEnd: string;
  ringColor: string;
  stampBg: string;
  stampText: string;
}

export const AVATAR_BACKDROPS: AvatarBackdropOption[] = [
  {
    id: 'paper',
    label: '暖纸米白',
    bgStart: '#FBF7EF',
    bgEnd: '#EFE4D2',
    ringColor: 'rgba(181, 132, 52, 0.28)',
    stampBg: '#C73E32',
    stampText: '#FFFDF9',
  },
  {
    id: 'vermilion',
    label: '贺岁朱红',
    bgStart: '#D14B3F',
    bgEnd: '#A92E24',
    ringColor: 'rgba(244, 211, 145, 0.42)',
    stampBg: '#F4D391',
    stampText: '#7D1E17',
  },
  {
    id: 'starlight',
    label: '午夜星空',
    bgStart: '#2B3B5E',
    bgEnd: '#19233B',
    ringColor: 'rgba(235, 206, 140, 0.36)',
    stampBg: '#E6C27A',
    stampText: '#1E2A45',
  },
];
