// The extension's own text in each language the game is fully translated into. Terms the game
// also uses are taken from its locale files (`pokemon-info`, `pokedex-ui-handler`,
// `starter-select-ui-handler`, `filter-bar`, `biomes` and `common`), so the overlay words things as
// the game does.

export const MESSAGE_LANGUAGES = ["en", "de", "es-ES", "fr", "it", "pt-BR", "ja", "ko", "zh-Hans", "zh-Hant"] as const;
export type MessageLanguage = (typeof MESSAGE_LANGUAGES)[number];

interface MessageTable {
  /** The level abbreviation, such as "Lv.". */
  level: string;
  /** HP, Attack, Defense, Sp. Atk, Sp. Def and Speed, as the game shortens them. */
  statLabels: readonly [string, string, string, string, string, string];
  baseStats: string;
  /** Label before the base stat total. */
  baseStatTotal: string;
  starterProgress: string;
  passive: string;
  passiveLocked: string;
  eggMoves: string;
  costReduction: string;
  natures: string;
  variants: string;
  candy: string;
  /** Whether the candy count comes before its label, as in "12 Candy". */
  candyAfterCount: boolean;
  nothingNew: string;
  newStarter: string;
  notShiny: string;
  shiny: string;
  /** Shiny tier names, which follow "Shiny" in brackets. */
  rareTier: string;
  epicTier: string;
  gender: string;
  form: string;
  ability: string;
  hiddenAbility: string;
  nature: string;
  iv: string;
  newNature: string;
  owned: string;
  noEffect: string;
  /** Names of the biome rarities, in `BiomePoolTier` order: five regular tiers, then four boss tiers. */
  rarities: readonly [string, string, string, string, string, string, string, string, string];
}

const MESSAGE_TABLES: Record<MessageLanguage, MessageTable> = {
  en: {
    level: "Lv.",
    statLabels: ["HP", "Atk", "Def", "SpA", "SpD", "Spe"],
    baseStats: "Base Stats",
    baseStatTotal: "BST",
    starterProgress: "Starter Progress",
    passive: "Passive",
    passiveLocked: "Passive Locked",
    eggMoves: "Egg Moves",
    costReduction: "Cost Reduction",
    natures: "Natures",
    variants: "Variants",
    candy: "Candy",
    candyAfterCount: true,
    nothingNew: "Nothing new",
    newStarter: "New Starter",
    notShiny: "Not Shiny",
    shiny: "Shiny",
    rareTier: "Rare",
    epicTier: "Epic",
    gender: "Gender",
    form: "Form",
    ability: "Ability",
    hiddenAbility: "Hidden Ability",
    nature: "Nature",
    iv: "IV",
    newNature: "New Nature",
    owned: "Owned",
    noEffect: "No effect",
    rarities: [
      "Common",
      "Uncommon",
      "Rare",
      "Super Rare",
      "Ultra Rare",
      "Boss",
      "Boss Rare",
      "Boss Super Rare",
      "Boss Ultra Rare",
    ],
  },
  de: {
    level: "Lv.",
    statLabels: ["KP", "Ang", "Vert", "SpAng", "SpVert", "Init"],
    baseStats: "Basiswerte",
    baseStatTotal: "Gesamt",
    starterProgress: "Starter-Fortschritt",
    passive: "Passive",
    passiveLocked: "Passive gesperrt",
    eggMoves: "Ei-Attacken",
    costReduction: "Kostenreduzierung",
    natures: "Wesen",
    variants: "Seltenheiten",
    candy: "Bonbons",
    candyAfterCount: true,
    nothingNew: "Nichts Neues",
    newStarter: "Neuer Starter",
    notShiny: "Normal",
    shiny: "Schillernd",
    rareTier: "Selten",
    epicTier: "Episch",
    gender: "Geschlecht",
    form: "Form",
    ability: "Fähigkeit",
    hiddenAbility: "Versteckte Fähigkeit",
    nature: "Wesen",
    iv: "IS",
    newNature: "Neues Wesen",
    owned: "Vorhanden",
    noEffect: "Keine Wirkung",
    rarities: [
      "Gewöhnlich",
      "Ungewöhnlich",
      "Selten",
      "Sehr selten",
      "Ultra selten",
      "Boss",
      "Boss selten",
      "Boss sehr selten",
      "Boss ultra selten",
    ],
  },
  "es-ES": {
    level: "Nv.",
    statLabels: ["PS", "Atq", "Def", "AtEs", "DefEs", "Vel"],
    baseStats: "Estadísticas base",
    baseStatTotal: "Total",
    starterProgress: "Progreso del inicial",
    passive: "Pasiva",
    passiveLocked: "Pasiva bloq.",
    eggMoves: "Mov. Huevo",
    costReduction: "Reducción de coste",
    natures: "Naturalezas",
    variants: "Variantes",
    candy: "Caramelos",
    candyAfterCount: true,
    nothingNew: "Nada nuevo",
    newStarter: "Nuevo inicial",
    notShiny: "Normal",
    shiny: "Variocolor",
    rareTier: "Raro",
    epicTier: "Épico",
    gender: "Género",
    form: "Forma",
    ability: "Habilidad",
    hiddenAbility: "Habilidad oculta",
    nature: "Naturaleza",
    iv: "IV",
    newNature: "Nueva naturaleza",
    owned: "Obtenida",
    noEffect: "Sin efecto",
    rarities: [
      "Común",
      "Poco común",
      "Raro",
      "Super raro",
      "Ultra raro",
      "Jefe",
      "Jefe Raro",
      "Jefe Super Raro",
      "Jefe Ultra Raro",
    ],
  },
  fr: {
    level: "N.",
    statLabels: ["PV", "Atq", "Déf", "AtqSp", "DéfSp", "Vit"],
    baseStats: "Stats de base",
    baseStatTotal: "Total",
    starterProgress: "Progression du starter",
    passive: "Passif",
    passiveLocked: "Passif verrouillé",
    eggMoves: "Capacités Œuf",
    costReduction: "Coût réduit",
    natures: "Natures",
    variants: "Variants",
    candy: "Bonbons",
    candyAfterCount: true,
    nothingNew: "Rien de nouveau",
    newStarter: "Nouveau starter",
    notShiny: "Normal",
    shiny: "Chromatique",
    rareTier: "Rare",
    epicTier: "Épique",
    gender: "Sexe",
    form: "Forme",
    ability: "Talent",
    hiddenAbility: "Talent caché",
    nature: "Nature",
    iv: "IV",
    newNature: "Nouvelle nature",
    owned: "Obtenue",
    noEffect: "Sans effet",
    rarities: [
      "Commun",
      "Peu commun",
      "Rare",
      "Super Rare",
      "Hyper Rare",
      "Boss",
      "Boss Rare",
      "Boss Super Rare",
      "Boss Hyper Rare",
    ],
  },
  it: {
    level: "L.",
    statLabels: ["PS", "Att", "Dif", "AttSp", "DifSp", "Vel"],
    baseStats: "Statistiche base",
    baseStatTotal: "Totale",
    starterProgress: "Progressi starter",
    passive: "Passiva",
    passiveLocked: "Passiva bloccata",
    eggMoves: "Mosse da Uova",
    costReduction: "Riduzione costo",
    natures: "Nature",
    variants: "Varianti",
    candy: "Caramelle",
    candyAfterCount: true,
    nothingNew: "Niente di nuovo",
    newStarter: "Nuovo starter",
    notShiny: "Non cromatico",
    shiny: "Cromatico",
    rareTier: "Raro",
    epicTier: "Epico",
    gender: "Genere",
    form: "Forma",
    ability: "Abilità",
    hiddenAbility: "Abilità speciale",
    nature: "Natura",
    iv: "IV",
    newNature: "Nuova natura",
    owned: "Ottenuta",
    noEffect: "Nessun effetto",
    rarities: [
      "Comune",
      "Non comune",
      "Raro",
      "Super raro",
      "Ultra raro",
      "Boss",
      "Boss raro",
      "Boss super raro",
      "Boss ultra raro",
    ],
  },
  "pt-BR": {
    level: "Nv.",
    statLabels: ["PS", "Atq", "Def", "AtEs", "DefEs", "Vel"],
    baseStats: "Atributos Básicos",
    baseStatTotal: "Total",
    starterProgress: "Progresso do inicial",
    passive: "Passiva",
    passiveLocked: "Passiva bloqueada",
    eggMoves: "Mov. de Ovo",
    costReduction: "Redução de Custo",
    natures: "Naturezas",
    variants: "Variantes",
    candy: "Doces",
    candyAfterCount: true,
    nothingNew: "Nada novo",
    newStarter: "Novo inicial",
    notShiny: "Normal",
    shiny: "Shiny",
    rareTier: "Raro",
    epicTier: "Épico",
    gender: "Sexo",
    form: "Forma",
    ability: "Habilidade",
    hiddenAbility: "Habilidade Oculta",
    nature: "Natureza",
    iv: "IV",
    newNature: "Nova natureza",
    owned: "Obtida",
    noEffect: "Sem efeito",
    rarities: [
      "Comum",
      "Incomum",
      "Raro",
      "Super Raro",
      "Ultra Raro",
      "Chefe",
      "Chefe Raro",
      "Chefe Super Raro",
      "Chefe Ultra Raro",
    ],
  },
  ja: {
    level: "Lv.",
    statLabels: ["ＨＰ", "攻撃", "防御", "特攻", "特防", "素早さ"],
    baseStats: "基本能力",
    baseStatTotal: "合計",
    starterProgress: "スターターの進捗",
    passive: "パッシブ",
    passiveLocked: "パッシブ未解放",
    eggMoves: "タマゴ技",
    costReduction: "ポイント削減",
    natures: "性格",
    variants: "色違いの色",
    candy: "アメ",
    candyAfterCount: false,
    nothingNew: "新しい解放なし",
    newStarter: "新スターター",
    notShiny: "非色違い",
    shiny: "色違い",
    rareTier: "レア",
    epicTier: "超レア",
    gender: "性別",
    form: "フォルム",
    ability: "特性",
    hiddenAbility: "隠れ特性",
    nature: "性格",
    iv: "個体値",
    newNature: "新しい性格",
    owned: "解放済み",
    noEffect: "効果なし",
    rarities: [
      "コモン",
      "アンコモン",
      "レア",
      "スーパーレア",
      "ウルトラレア",
      "ボス",
      "レアボス",
      "スーパーレアボス",
      "ウルトラレアボス",
    ],
  },
  ko: {
    level: "Lv.",
    statLabels: ["HP", "공격", "방어", "특공", "특방", "스피드"],
    baseStats: "종족값",
    baseStatTotal: "총합",
    starterProgress: "스타팅 진행도",
    passive: "패시브",
    passiveLocked: "패시브 잠김",
    eggMoves: "알 기술",
    costReduction: "코스트 감소",
    natures: "성격",
    variants: "색상",
    candy: "사탕",
    candyAfterCount: false,
    nothingNew: "새로운 해금 없음",
    newStarter: "새 스타팅",
    notShiny: "기본",
    shiny: "색이 다른",
    rareTier: "레어",
    epicTier: "에픽",
    gender: "성별",
    form: "폼",
    ability: "특성",
    hiddenAbility: "숨겨진 특성",
    nature: "성격",
    iv: "개체값",
    newNature: "새 성격",
    owned: "해금됨",
    noEffect: "효과 없음",
    rarities: [
      "보통",
      "드묾",
      "레어",
      "슈퍼 레어",
      "하이퍼 레어",
      "보스",
      "레어 보스",
      "슈퍼 레어 보스",
      "하이퍼 레어 보스",
    ],
  },
  "zh-Hans": {
    level: "Lv.",
    statLabels: ["ＨＰ", "攻击", "防御", "特攻", "特防", "速度"],
    baseStats: "基础能力值",
    baseStatTotal: "总和",
    starterProgress: "初始宝可梦进度",
    passive: "被动",
    passiveLocked: "被动未解锁",
    eggMoves: "蛋招式",
    costReduction: "费用降低",
    natures: "性格",
    variants: "变种",
    candy: "糖果",
    candyAfterCount: false,
    nothingNew: "无新解锁",
    newStarter: "新初始宝可梦",
    notShiny: "无闪光",
    shiny: "闪光",
    rareTier: "稀有",
    epicTier: "史诗",
    gender: "性别",
    form: "形态",
    ability: "特性",
    hiddenAbility: "梦特",
    nature: "性格",
    iv: "个体值",
    newNature: "新性格",
    owned: "已解锁",
    noEffect: "无效果",
    rarities: [
      "普通",
      "罕见",
      "稀有",
      "非常稀有",
      "极其稀有",
      "Boss",
      "Boss：稀有",
      "Boss：非常稀有",
      "Boss：极其稀有",
    ],
  },
  "zh-Hant": {
    level: "Lv.",
    statLabels: ["ＨＰ", "攻擊", "防禦", "特攻", "特防", "速度"],
    baseStats: "基礎能力值",
    baseStatTotal: "總和",
    starterProgress: "初始寶可夢進度",
    passive: "被動",
    passiveLocked: "被動未解鎖",
    eggMoves: "孵化招式",
    costReduction: "費用降低",
    natures: "性格",
    variants: "變種",
    candy: "糖果",
    candyAfterCount: false,
    nothingNew: "無新解鎖",
    newStarter: "新初始寶可夢",
    notShiny: "通常",
    shiny: "閃光",
    rareTier: "稀有",
    epicTier: "史詩",
    gender: "性別",
    form: "形態",
    ability: "特性",
    hiddenAbility: "隱藏特性",
    nature: "性格",
    iv: "個體值",
    newNature: "新性格",
    owned: "已解鎖",
    noEffect: "無效果",
    rarities: [
      "普通",
      "罕見",
      "稀有",
      "非常稀有",
      "極其稀有",
      "Boss",
      "Boss：稀有",
      "Boss：非常稀有",
      "Boss：極其稀有",
    ],
  },
};

/** The extension's text in one language, with numbers filled in where a line has them. */
export interface Messages {
  language: MessageLanguage;
  enemyTitle(name: string, level: number): string;
  statLabels: readonly string[];
  baseStats: string;
  baseStatTotal(total: number): string;
  starterProgress: string;
  passive: string;
  passiveLocked: string;
  eggMoves(count: number, total: number): string;
  costReduction(count: number, total: number): string;
  natures(count: number, total: number): string;
  /** `total` is `null` when the number of variants the species has is unknown. */
  variants(count: number, total: number | null): string;
  /** `eggCost` is `null` when the starter's egg price is unknown. */
  candy(count: number, eggCost: number | null): string;
  nothingNew: string;
  newStarter: string;
  notShiny: string;
  shiny: string;
  rareShiny: string;
  epicShiny: string;
  gender: string;
  form: string;
  ability: string;
  hiddenAbility: string;
  nature: string;
  iv: string;
  newNature: string;
  owned: string;
  noEffect: string;
  /** Names of the biome rarities, in `BiomePoolTier` order. */
  rarities: readonly string[];
}

const messagesByLanguage = new Map<MessageLanguage, Messages>();

export function getMessages(language: MessageLanguage): Messages {
  let messages = messagesByLanguage.get(language);
  if (!messages) {
    messages = createMessages(language, MESSAGE_TABLES[language]);
    messagesByLanguage.set(language, messages);
  }
  return messages;
}

function createMessages(language: MessageLanguage, table: MessageTable): Messages {
  const progress = (label: string, count: number, total: number): string => `${label} ${count}/${total}`;
  return {
    language,
    statLabels: table.statLabels,
    baseStats: table.baseStats,
    starterProgress: table.starterProgress,
    passive: table.passive,
    passiveLocked: table.passiveLocked,
    nothingNew: table.nothingNew,
    newStarter: table.newStarter,
    notShiny: table.notShiny,
    shiny: table.shiny,
    gender: table.gender,
    form: table.form,
    ability: table.ability,
    hiddenAbility: table.hiddenAbility,
    nature: table.nature,
    iv: table.iv,
    newNature: table.newNature,
    owned: table.owned,
    noEffect: table.noEffect,
    rarities: table.rarities,
    enemyTitle: (name, level) => `${name}  ${table.level} ${level}`,
    baseStatTotal: total => `${table.baseStatTotal} ${total}`,
    eggMoves: (count, total) => progress(table.eggMoves, count, total),
    costReduction: (count, total) => progress(table.costReduction, count, total),
    natures: (count, total) => progress(table.natures, count, total),
    variants: (count, total) => (total === null ? `${table.variants} ${count}` : progress(table.variants, count, total)),
    candy: (count, eggCost) => {
      const amount = eggCost === null ? String(count) : `${count}/${eggCost}`;
      return table.candyAfterCount ? `${amount} ${table.candy}` : `${table.candy} ${amount}`;
    },
    rareShiny: `${table.shiny} (${table.rareTier})`,
    epicShiny: `${table.shiny} (${table.epicTier})`,
  };
}

/** Key under which the game's language detector saves the player's language in `localStorage`. */
const GAME_LANGUAGE_STORAGE_KEY = "prLang";

/**
 * The game's language, read in the page. The game reloads the page when the player changes it, so
 * reading it once is enough.
 */
export function detectGameLanguage(): string | null {
  try {
    return localStorage.getItem(GAME_LANGUAGE_STORAGE_KEY) ?? navigator.language;
  } catch {
    // Storage access can be blocked by the browser's privacy settings.
    return navigator.language;
  }
}

/**
 * Picks the closest translated language for a game or browser language code, as the game's own
 * fallbacks do: Latin American Spanish falls back to Spanish (Spain), and an unknown code to English.
 */
export function resolveMessageLanguage(languageCode: string | null | undefined): MessageLanguage {
  if (!languageCode) {
    return "en";
  }
  if ((MESSAGE_LANGUAGES as readonly string[]).includes(languageCode)) {
    return languageCode as MessageLanguage;
  }
  const normalizedCode = languageCode.toLowerCase();
  if (normalizedCode.startsWith("zh")) {
    return /hant|tw|hk|mo/.test(normalizedCode) ? "zh-Hant" : "zh-Hans";
  }
  const baseLanguage = normalizedCode.split("-")[0];
  const languagesByBase: Partial<Record<string, MessageLanguage>> = {
    en: "en",
    de: "de",
    es: "es-ES",
    fr: "fr",
    it: "it",
    pt: "pt-BR",
    ja: "ja",
    ko: "ko",
  };
  return (baseLanguage && languagesByBase[baseLanguage]) || "en";
}
