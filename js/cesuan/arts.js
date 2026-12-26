/* 观星演命入口配置。后续只需改这一表即可替换名称、说明、图案和路由。 */
window.OC_ARTS = [
  {
    id: "bazi",
    slug: "bazi",
    name: "八字",
    description: "以四柱干支推演气运",
    iconKey: "pillars"
  },
  {
    id: "ziwei",
    slug: "ziwei",
    name: "紫微",
    description: "以十二宫星曜观格局",
    iconKey: "palace"
  },
  {
    id: "liuyao",
    slug: "liuyao",
    name: "六爻",
    description: "以卦象动静问一事",
    iconKey: "yao"
  },
  {
    id: "liuren",
    slug: "liuren",
    name: "六壬",
    description: "以天地盘式推课体",
    iconKey: "plates"
  },
  {
    id: "qimen",
    slug: "qimen",
    name: "奇门",
    description: "以九宫八门察时空",
    iconKey: "nine"
  },
  {
    id: "zhouyi",
    slug: "zhouyi",
    name: "周易",
    description: "以卦辞爻象明义理",
    iconKey: "hexagram"
  }
];

window.OC_ICONS = {
  pillars:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M14 16v32M26 16v32M38 16v32M50 16v32"/><path d="M12 16h4M24 16h4M36 16h4M48 16h4M12 48h4M24 48h4M36 48h4M48 48h4"/><circle cx="14" cy="32" r="1.3" fill="currentColor" stroke="none"/><circle cx="26" cy="26" r="1.3" fill="currentColor" stroke="none"/><circle cx="38" cy="38" r="1.3" fill="currentColor" stroke="none"/><circle cx="50" cy="30" r="1.3" fill="currentColor" stroke="none"/></g></svg>',
  palace:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="12" y="12" width="40" height="40"/><path d="M22 12v40M32 12v10M32 42v10M42 12v40M12 22h40M12 32h10M42 32h10M12 42h40"/><rect x="22" y="22" width="20" height="20"/></g></svg>',
  yao:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M16 16h32M16 23h32M16 30h13M35 30h13M16 37h32M16 44h13M35 44h13M16 51h32"/></g></svg>',
  plates:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="11"/><path d="M32 12v40M12 32h40"/><circle cx="32" cy="32" r="1.6" fill="currentColor" stroke="none"/></g></svg>',
  nine:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="13" y="13" width="38" height="38"/><path d="M13 25.7h38M13 38.3h38M25.7 13v38M38.3 13v38"/><circle cx="32" cy="32" r="1.5" fill="currentColor" stroke="none"/><circle cx="19.3" cy="19.3" r="1.2" fill="currentColor" stroke="none"/><circle cx="44.7" cy="44.7" r="1.2" fill="currentColor" stroke="none"/></g></svg>',
  hexagram:
    '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><circle cx="32" cy="32" r="20"/><path d="M22 22h20M22 28h8M34 28h8M22 34h20M22 40h8M34 40h8"/></g></svg>'
};
