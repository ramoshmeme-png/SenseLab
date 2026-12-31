/**
 * Audited & enriched ENGINE_SPECS for all 57 SenseLab simulation engines.
 * Every spec defines:
 * - engineType: 'growth' | 'chemistry' | 'circuit' | 'physics' | 'classification' | 'earth'
 * - variables: [{ key, labelAr, labelEn, min, max, step, default, unit, unitAr, unitEn }, ...]
 * - formula: { ar, en, expression }
 * - presets: { lAr, mAr, hAr, lEn, mEn, hEn }
 * - challenge: { qAr, qEn, oAr, oEn, ans, explainAr, explainEn }
 * - palette: { c1, c2, icon }
 */

export const ENGINE_TYPES = [
  'growth',
  'chemistry',
  'circuit',
  'physics',
  'classification',
  'earth'
];

export const ENGINE_SPECS = {
  mol_shape: {
    engineType: 'chemistry',
    palette: { c1: '#8b5cf6', c2: '#3b0764', icon: '🔷' },
    variables: [
      { key: 'v1', labelAr: 'عدد الروابط التساهمية', labelEn: 'Bonding Pairs', unit: 'bonds', unitAr: 'روابط', unitEn: 'bonds', min: 1, max: 6, default: 3, step: 1 },
      { key: 'v2', labelAr: 'أزواج الإلكترونات الحرة', labelEn: 'Lone Electron Pairs', unit: 'pairs', unitAr: 'أزواج', unitEn: 'pairs', min: 0, max: 3, default: 1, step: 1 }
    ],
    formula: {
      ar: 'نظرية تنافر أزواج إلكترونات التكافؤ (VSEPR): العدد الفراغي SN = الروابط + الأزواج الحرة',
      en: 'VSEPR Theory: Steric Number SN = Bonding Pairs + Lone Pairs',
      expression: 'SN = bondingPairs + lonePairs'
    },
    presets: {
      lAr: '➖ خطي (CO₂)', mAr: '🔺 هرمي ثلاثي (NH₃)', hAr: '🔷 رباعي الأوجه (CH₄)',
      lEn: '➖ Linear (CO₂)', mEn: '🔺 Pyramidal (NH₃)', hEn: '🔷 Tetrahedral (CH₄)'
    },
    challenge: {
      qAr: 'ما الشكل الهندسي لجزيء يمتلك 4 روابط تساهمية وصفر من الأزواج الحرة (مثل CH₄)؟',
      qEn: 'What is the molecular geometry of a molecule with 4 bonding pairs and 0 lone pairs (e.g. CH₄)?',
      oAr: ['خطي (180°)', 'رباعي الأوجه (109.5°)', 'مثلث مستوٍ (120°)'],
      oEn: ['Linear (180°)', 'Tetrahedral (109.5°)', 'Trigonal Planar (120°)'],
      ans: 1,
      explainAr: 'وفق نظرية VSEPR، تتنافر 4 روابط متكافئة لتشكل رباعي الأوجه بزاوية 109.5°.',
      explainEn: 'By VSEPR theory, 4 equivalent bonding pairs repel into a tetrahedral shape at 109.5°.'
    }
  },

  mol_polar: {
    engineType: 'chemistry',
    palette: { c1: '#a855f7', c2: '#4c1d95', icon: '🧲' },
    variables: [
      { key: 'v1', labelAr: 'فرق السالبية الكهربائية (ΔEN)', labelEn: 'Electronegativity Diff (ΔEN)', unit: 'ΔEN', unitAr: 'ΔEN', unitEn: 'ΔEN', min: 0, max: 3.0, default: 1.2, step: 0.1 },
      { key: 'v2', labelAr: 'زاوية الرابطة (°)', labelEn: 'Bond Angle (°)', unit: '°', unitAr: '°', unitEn: '°', min: 90, max: 180, default: 104.5, step: 1.5 }
    ],
    formula: {
      ar: 'عزم ثنائي القطب μ = q × d · يحدد قطبية الجزيء حسب فرق السالبية والتماثل',
      en: 'Dipole Moment μ = q × d · Determines molecular polarity from ΔEN and symmetry',
      expression: 'μ = ΔEN × |cos(θ / 2)|'
    },
    presets: {
      lAr: '⚪ غير قطبي', mAr: '🧲 تساهمي قطبي (H₂O)', hAr: '⚡ رابطة أيونية (NaCl)',
      lEn: '⚪ Nonpolar', mEn: '🧲 Polar Covalent', hEn: '⚡ Ionic Bond'
    },
    challenge: {
      qAr: 'متى تُصنّف الرابطة الكيميائية عادةً بأنها رابطة تساهمية قطبية؟',
      qEn: 'When is a chemical bond typically classified as polar covalent?',
      oAr: ['عندما يكون ΔEN أقل من 0.4', 'عندما يكون ΔEN بين 0.4 و 1.7', 'عندما تكون الزاوية 180° دائماً'],
      oEn: ['When ΔEN < 0.4', 'When ΔEN is between 0.4 and 1.7', 'Whenever bond angle is 180°'],
      ans: 1,
      explainAr: 'فرق السالبية المتوسط (0.4 إلى 1.7) يسبب توزيعاً غير متكافئ للشحنة في الرابطة التساهمية.',
      explainEn: 'An intermediate electronegativity difference (0.4–1.7) creates unequal electron sharing.'
    }
  },

  mol_bond: {
    engineType: 'chemistry',
    palette: { c1: '#7c3aed', c2: '#2e1065', icon: '🔗' },
    variables: [
      { key: 'v1', labelAr: 'عدد الذرات المرتبطة', labelEn: 'Bonded Atoms', unit: 'atoms', unitAr: 'ذرات', unitEn: 'atoms', min: 2, max: 6, default: 3, step: 1 },
      { key: 'v2', labelAr: 'طاقة الرابطة (kJ/mol)', labelEn: 'Bond Energy (kJ/mol)', unit: 'kJ/mol', unitAr: 'kJ/mol', unitEn: 'kJ/mol', min: 150, max: 950, default: 430, step: 20 }
    ],
    formula: {
      ar: 'طاقة الترابط الكلية E_total = عدد الروابط × طاقة الرابطة (kJ/mol)',
      en: 'Total Bonding Energy E_total = Bonded Atoms × Bond Energy (kJ/mol)',
      expression: 'E_total = n × E_bond'
    },
    presets: {
      lAr: '🔗 رابطة أحادية', mAr: '🔗 رابطة ثنائية', hAr: '🔗 رابطة ثلاثية قوية',
      lEn: '🔗 Single Bond', mEn: '🔗 Double Bond', hEn: '🔗 Triple Bond'
    },
    challenge: {
      qAr: 'أي نوع من الروابط التساهمية يحتاج أعلى طاقة لكسره؟',
      qEn: 'Which type of covalent bond requires the highest energy to break?',
      oAr: ['الرابطة الأحادية', 'الرابطة الثنائية', 'الرابطة الثلاثية'],
      oEn: ['Single bond', 'Double bond', 'Triple bond'],
      ans: 2,
      explainAr: 'الرابطة الثلاثية تشترك في 3 أزواج من الإلكترونات فتكون أقصر وأقوى.',
      explainEn: 'A triple bond shares three electron pairs, making it shortest and strongest.'
    }
  },

  atom: {
    engineType: 'chemistry',
    palette: { c1: '#6366f1', c2: '#1e1b4b', icon: '⚛️' },
    variables: [
      { key: 'v1', labelAr: 'عدد البروتونات (العدد الذري Z)', labelEn: 'Protons (Atomic Number Z)', unit: 'p⁺', unitAr: 'p⁺', unitEn: 'p⁺', min: 1, max: 20, default: 6, step: 1 },
      { key: 'v2', labelAr: 'عدد النيوترونات (N)', labelEn: 'Neutrons (N)', unit: 'n⁰', unitAr: 'n⁰', unitEn: 'n⁰', min: 0, max: 24, default: 6, step: 1 }
    ],
    formula: {
      ar: 'العدد الكتلي A = Z + N · استقرار النواة وتكوين النظائر',
      en: 'Mass Number A = Z + N · Nuclear Stability & Isotopes',
      expression: 'A = Z + N'
    },
    presets: {
      lAr: '⚛️ هيدروجين/هيليوم', mAr: '⚛️ كربون مستقر (C-12)', hAr: '☢️ نظير ثقيل',
      lEn: '⚛️ Light Atom', mEn: '⚛️ Stable Carbon (C-12)', hEn: '☢️ Heavy Isotope'
    },
    challenge: {
      qAr: 'ما الذي يحدد هوية العنصر الكيميائي في الجدول الدوري؟',
      qEn: 'What uniquely determines the identity of a chemical element?',
      oAr: ['عدد النيوترونات (N)', 'عدد البروتونات (العدد الذري Z)', 'كتلة الإلكترونات'],
      oEn: ['Number of neutrons (N)', 'Number of protons (Atomic Number Z)', 'Mass of electrons'],
      ans: 1,
      explainAr: 'العدد الذري Z (عدد البروتونات) ثابت لكل عنصر، بينما تغير النيوترونات ينتج نظائر.',
      explainEn: 'Atomic number Z (protons) defines the element; changing neutrons produces isotopes.'
    }
  },

  stoich: {
    engineType: 'chemistry',
    palette: { c1: '#0d9488', c2: '#134e4a', icon: '⚖️' },
    variables: [
      { key: 'v1', labelAr: 'عدد مولات المتفاعل (A)', labelEn: 'Moles of Reactant (A)', unit: 'mol', unitAr: 'mol', unitEn: 'mol', min: 0.5, max: 10, default: 2, step: 0.5 },
      { key: 'v2', labelAr: 'عدد مولات المتفاعل (B)', labelEn: 'Moles of Reactant (B)', unit: 'mol', unitAr: 'mol', unitEn: 'mol', min: 0.5, max: 10, default: 3, step: 0.5 }
    ],
    formula: {
      ar: 'قانون حفظ الكتلة: الناتج النظري = min(n_A, n_B) · الفائض = |n_A - n_B|',
      en: 'Conservation of Mass: Theoretical Yield = min(n_A, n_B) · Excess = |n_A - n_B|',
      expression: 'Yield = min(nA, nB)'
    },
    presets: {
      lAr: '⚖️ متفاعل A محدد', mAr: '🎯 تفاعل متكافئ', hAr: '⚖️ فائض من A',
      lEn: '⚖️ A Limiting', mEn: '🎯 Balanced Stoich', hEn: '⚖️ Excess A'
    },
    challenge: {
      qAr: 'ما المقصود بالمادة المحددة للتفاعل الكيميائي؟',
      qEn: 'What is the limiting reactant in a chemical reaction?',
      oAr: ['المادة التي تبقى فائضة بعد التفاعل', 'المادة التي تُستهلك أولاً وتحدد كمية الناتج', 'المادة المحفزة للتفاعل'],
      oEn: ['The substance left over', 'The reactant consumed first that limits product yield', 'The catalyst'],
      ans: 1,
      explainAr: 'بمجرد استهلاك المادة المحددة بالكامل يتوقف التفاعل ويتحدد الناتج النظري.',
      explainEn: 'Once the limiting reactant is completely consumed, the reaction stops.'
    }
  },

  equilib: {
    engineType: 'chemistry',
    palette: { c1: '#14b8a6', c2: '#115e59', icon: '🔄' },
    variables: [
      { key: 'v1', labelAr: 'درجة الحرارة (T)', labelEn: 'Temperature (T)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 10, max: 120, default: 45, step: 5 },
      { key: 'v2', labelAr: 'تركيز المتفاعلات', labelEn: 'Reactant Concentration', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.2, max: 4.0, default: 1.5, step: 0.2 }
    ],
    formula: {
      ar: 'مبدأ لوتشاتلييه: إزاحة الاتزان الكيميائي (Kc) لتخفيف المؤثر الخارجي',
      en: "Le Chatelier's Principle: Equilibrium Shift (Kc) counteracts external stress",
      expression: 'Kc = [R] × (1 + T / 100)'
    },
    presets: {
      lAr: '❄️ حرارة منخفضة', mAr: '⚖️ اتزان ديناميكي', hAr: '🔥 إزاحة للنواتج',
      lEn: '❄️ Low Temp', mEn: '⚖️ Dynamic Equilibrium', hEn: '🔥 Shift to Products'
    },
    challenge: {
      qAr: 'حسب مبدأ لوتشاتلييه، كيف يستجيب نظام متزن عند زيادة تركيز المتفاعلات؟',
      qEn: "According to Le Chatelier's principle, how does an equilibrium system respond to adding reactants?",
      oAr: ['ينزاح نحو تكوين النواتج', 'يتوقف التفاعل نهائياً', 'ينزاح نحو المتفاعلات'],
      oEn: ['Shifts toward products', 'Stops completely', 'Shifts toward reactants'],
      ans: 0,
      explainAr: 'يستهلك النظام الزيادة في المتفاعلات بإزاحة الاتزان نحو النواتج لاستعادة التوازن.',
      explainEn: 'The system consumes added reactants by shifting forward toward products.'
    }
  },

  kinetics: {
    engineType: 'chemistry',
    palette: { c1: '#0891b2', c2: '#164e63', icon: '⏱️' },
    variables: [
      { key: 'v1', labelAr: 'تركيز المتفاعلات [A]', labelEn: 'Reactant Conc. [A]', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.2, max: 4.0, default: 1.4, step: 0.2 },
      { key: 'v2', labelAr: 'درجة الحرارة (T)', labelEn: 'Temperature (T)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 10, max: 100, default: 35, step: 5 }
    ],
    formula: {
      ar: 'سرعة التفاعل: Rate = k[A]^n · تزداد التصادمات الفعالة بارتفاع الحرارة',
      en: 'Reaction Rate: Rate = k[A]^n · Effective collisions rise with temperature',
      expression: 'Rate = [A] × 1.04^(T - 20)'
    },
    presets: {
      lAr: '🐢 تفاعل بطيء', mAr: '⏱️ سرعة منتظمة', hAr: '⚡ تفاعل سريع جداً',
      lEn: '🐢 Slow Rate', mEn: '⏱️ Steady Rate', hEn: '⚡ Rapid Reaction'
    },
    challenge: {
      qAr: 'لماذا يسرّع رفع درجة الحرارة معظم التفاعلات الكيميائية؟',
      qEn: 'Why does raising temperature accelerate most chemical reactions?',
      oAr: ['يقلل طاقة الجزيئات', 'يزيد عدد التصادمات الفعالة التي تتجاوز طاقة التنشيط', 'يزيد حجم الوعاء'],
      oEn: ['Decreases molecular energy', 'Increases effective collisions exceeding activation energy', 'Expands the flask'],
      ans: 1,
      explainAr: 'ارتفاع الحرارة يرفع الطاقة الحركية للجزيئات فتزداد التصادمات الفعالة.',
      explainEn: 'Higher temperature increases kinetic energy, yielding more effective collisions.'
    }
  },

  states: {
    engineType: 'chemistry',
    palette: { c1: '#f97316', c2: '#7c2d12', icon: '🧊' },
    variables: [
      { key: 'v1', labelAr: 'الطاقة الحرارية المضافة (Q)', labelEn: 'Thermal Energy Added (Q)', unit: 'kJ', unitAr: 'kJ', unitEn: 'kJ', min: 0, max: 340, default: 60, step: 5 },
      { key: 'v2', labelAr: 'كتلة العينة (m)', labelEn: 'Sample Mass (m)', unit: 'g', unitAr: 'g', unitEn: 'g', min: 50, max: 200, default: 100, step: 25 }
    ],
    formula: {
      ar: 'منحنى التسخين للماء: Q = m·c·ΔT · ثبات الحرارة عند الانصهار (0°C) والغليان (100°C)',
      en: 'Water Heating Curve: Q = m·c·ΔT · Constant-T Phase Plateaus at 0°C & 100°C',
      expression: 'T(Q, m) with Lf = 334 J/g, Lv = 2260 J/g'
    },
    presets: {
      lAr: '🧊 جليد (صلب)', mAr: '💧 ماء (سائل)', hAr: '💨 بخار (غاز)',
      lEn: '🧊 Ice (Solid)', mEn: '💧 Liquid Water', hEn: '💨 Steam (Gas)'
    },
    challenge: {
      qAr: 'عند أي درجة حرارة يتحول الماء النقي إلى غاز (يغلي) تحت ضغط 1 atm؟',
      qEn: 'At what temperature does pure water boil at 1 atm pressure?',
      oAr: ['0 °C', '50 °C', '100 °C'],
      oEn: ['0 °C', '50 °C', '100 °C'],
      ans: 2,
      explainAr: 'نقطة غليان الماء القياسية عند ضغط جوي واحد هي 100 درجة مئوية.',
      explainEn: 'Pure water boils at 100 °C under standard atmospheric pressure (1 atm).'
    }
  },

  gas: {
    engineType: 'chemistry',
    palette: { c1: '#ea580c', c2: '#7c2d12', icon: '💨' },
    variables: [
      { key: 'v1', labelAr: 'درجة الحرارة المطلقة (T)', labelEn: 'Absolute Temp (T)', unit: 'K', unitAr: 'K', unitEn: 'K', min: 150, max: 600, default: 300, step: 10 },
      { key: 'v2', labelAr: 'حجم الوعاء (V)', labelEn: 'Container Volume (V)', unit: 'L', unitAr: 'L', unitEn: 'L', min: 1, max: 10, default: 4, step: 0.5 }
    ],
    formula: {
      ar: 'قانون الغاز المثالي: P = nRT ÷ V (ضغط الغاز وحركة الجزيئات)',
      en: 'Ideal Gas Law: P = nRT / V (Gas Pressure & Molecular Motion)',
      expression: 'P = (0.0821 × T) / V'
    },
    presets: {
      lAr: '❄️ تبريد (ضغط خفيف)', mAr: '🌡️ ظروف قياسية', hAr: '🔥 تسخين (ضغط عالٍ)',
      lEn: '❄️ Cool Gas', mEn: '🌡️ Standard', hEn: '🔥 Heat Gas'
    },
    challenge: {
      qAr: 'حسب قانون الغاز المثالي (P = nRT/V)، ماذا يحدث للضغط إذا قلّلنا الحجم للنصف مع ثبات الحرارة؟',
      qEn: 'By the Ideal Gas Law (P = nRT/V), what happens to pressure if volume is halved at constant T?',
      oAr: ['يقل للنصف', 'يتضاعف', 'يبقى ثابتاً'],
      oEn: ['Halves', 'Doubles', 'Stays constant'],
      ans: 1,
      explainAr: 'العلاقة بين الضغط والحجم عكسية عند ثبات درجة الحرارة (قانون بويل).',
      explainEn: 'Pressure is inversely proportional to volume at constant temperature (Boyle Law).'
    }
  },

  density: {
    engineType: 'physics',
    palette: { c1: '#0284c7', c2: '#0c4a6e', icon: '⚖️' },
    variables: [
      { key: 'v1', labelAr: 'كتلة الجسم (m)', labelEn: 'Object Mass (m)', unit: 'g', unitAr: 'g', unitEn: 'g', min: 10, max: 500, default: 120, step: 10 },
      { key: 'v2', labelAr: 'حجم الجسم (V)', labelEn: 'Object Volume (V)', unit: 'cm³', unitAr: 'cm³', unitEn: 'cm³', min: 10, max: 300, default: 100, step: 10 }
    ],
    formula: {
      ar: 'الكثافة: ρ = m ÷ V (g/cm³) · يطفو الجسم إذا كانت كثافته أقل من 1.0',
      en: 'Density: ρ = m / V (g/cm³) · Floats in water if ρ < 1.0',
      expression: 'ρ = m / V'
    },
    presets: {
      lAr: '🛟 فلين (يطفو)', mAr: '🪵 خشب (متوازن)', hAr: '⬇️ ألمنيوم (يغوص)',
      lEn: '🛟 Cork (Floats)', mEn: '🪵 Wood', hEn: '⬇️ Aluminium (Sinks)'
    },
    challenge: {
      qAr: 'جسم كتلته 80 g وحجمه 100 cm³؛ هل يطفو أم يغوص في الماء النقي؟',
      qEn: 'An object has mass 80 g and volume 100 cm³. Will it float or sink in pure water?',
      oAr: ['يطفو لأن كثافته 0.8 أقل من 1.0', 'يغوص لأن كتلته كبيرة', 'يذوب فوراً'],
      oEn: ['Floats because density 0.8 < 1.0', 'Sinks because mass is large', 'Dissolves immediately'],
      ans: 0,
      explainAr: 'كثافة الجسم ρ = 80/100 = 0.8 g/cm³ وهي أقل من كثافة الماء (1.0 g/cm³) لذلك يطفو.',
      explainEn: 'Density ρ = 80/100 = 0.8 g/cm³, which is less than water (1.0 g/cm³), so it floats.'
    }
  },

  thermo: {
    engineType: 'chemistry',
    palette: { c1: '#dc2626', c2: '#7f1d1d', icon: '🔥' },
    variables: [
      { key: 'v1', labelAr: 'كتلة المادة (m)', labelEn: 'Sample Mass (m)', unit: 'g', unitAr: 'g', unitEn: 'g', min: 10, max: 200, default: 50, step: 5 },
      { key: 'v2', labelAr: 'التغير في الحرارة (ΔT)', labelEn: 'Temp Change (ΔT)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 1, max: 80, default: 20, step: 1 }
    ],
    formula: {
      ar: 'كمية الحرارة في المسعر: Q = m · c · ΔT (كيلو جول)',
      en: 'Calorimetry Heat Transfer: Q = m · c · ΔT (kJ)',
      expression: 'Q = (m × 4.18 × ΔT) / 1000'
    },
    presets: {
      lAr: '🌡️ تسخين خفيف', mAr: '🔥 انتقال معتدل', hAr: '🌋 طاقة حرارية عالية',
      lEn: '🌡️ Gentle Heat', mEn: '🔥 Moderate Heat', hEn: '🌋 High Heat Energy'
    },
    challenge: {
      qAr: 'في معادلة المسعر Q = m·c·ΔT، ماذا يمثل الرمز c؟',
      qEn: 'In the calorimetry equation Q = m·c·ΔT, what does c represent?',
      oAr: ['سرعة الضوء', 'الحرارة النوعية للمادة', 'التركيز المولاري'],
      oEn: ['Speed of light', 'Specific heat capacity', 'Molar concentration'],
      ans: 1,
      explainAr: 'يمثل c الحرارة النوعية، أي كمية الحرارة اللازمة لرفع حرارة 1g من المادة بمقدار 1°C.',
      explainEn: 'c is specific heat capacity: heat required to raise 1 g of a substance by 1 °C.'
    }
  },

  titration: {
    engineType: 'chemistry',
    palette: { c1: '#0ea5e9', c2: '#0c4a6e', icon: '🧪' },
    variables: [
      { key: 'v1', labelAr: 'حجم القاعدة المضافة (NaOH 0.10 M)', labelEn: 'Volume of NaOH Added (0.10 M)', unit: 'mL', unitAr: 'mL', unitEn: 'mL', min: 0, max: 50, default: 25, step: 0.5 },
      { key: 'v2', labelAr: 'تركيز الحمض في الدورق (HCl 25 mL)', labelEn: 'Acid Concentration (25 mL HCl)', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.05, max: 0.20, default: 0.10, step: 0.01 }
    ],
    formula: {
      ar: 'معايرة حمض قوي بقاعدة قوية: n(H⁺) = n(OH⁻) · نقطة التكافؤ عند pH = 7.00',
      en: 'Strong Acid-Base Titration: n(H⁺) = n(OH⁻) · Equivalence at pH = 7.00',
      expression: 'pH = -log10([H⁺](Vb, Ca))'
    },
    presets: {
      lAr: '🧪 وسط حمضي (HCl)', mAr: '⚖️ تنفيذ التعادل (pH=7)', hAr: '🧪 وسط قاعدي (NaOH)',
      lEn: '🧪 Acidic (HCl)', mEn: '⚖️ Neutralize (pH=7)', hEn: '🧪 Basic (NaOH)'
    },
    challenge: {
      qAr: 'عند الوصول إلى نقطة التكافؤ في معايرة حمض قوي (HCl) بقاعدة قوية (NaOH)، كم تكون قيمة pH؟',
      qEn: 'At the equivalence point of strong acid-base titration (HCl + NaOH), what is the pH?',
      oAr: ['2.0 (حمضي)', '7.0 (متعادل)', '12.5 (قاعدي)'],
      oEn: ['2.0 (Acidic)', '7.0 (Neutral)', '12.5 (Basic)'],
      ans: 1,
      explainAr: 'تتساوى مولات H⁺ و OH⁻ تماماً عند نقطة التكافؤ فينتج محلول متعادل pH = 7.0.',
      explainEn: 'Moles of H⁺ equal moles of OH⁻ at equivalence, forming a neutral solution (pH = 7.0).'
    }
  },

  ph_scale: {
    engineType: 'chemistry',
    palette: { c1: '#06b6d4', c2: '#164e63', icon: '🧫' },
    variables: [
      { key: 'v1', labelAr: 'حجم الماء المضاف للتخفيف', labelEn: 'Dilution Water Added', unit: 'mL', unitAr: 'mL', unitEn: 'mL', min: 0, max: 900, default: 100, step: 25 },
      { key: 'v2', labelAr: 'الرقم الهيدروجيني الابتدائي (pH₀)', labelEn: 'Initial Solution pH₀', unit: 'pH', unitAr: 'pH', unitEn: 'pH', min: 1, max: 13, default: 2, step: 1 }
    ],
    formula: {
      ar: 'التخفيف ومقياس الحموضة: pH = -log[H⁺] · التخفيف بالماء يقرب المحلول من 7.0',
      en: 'pH Scale & Dilution: pH = -log[H⁺] · Dilution shifts pH toward 7.0',
      expression: 'pH = -log10([H+]0 × 100/(100+Vw) + 1e-7)'
    },
    presets: {
      lAr: '🍋 مركز (0 mL ماء)', mAr: '🧪 تخفيف متوسط', hAr: '💧 تخفيف عالٍ (900 mL)',
      lEn: '🍋 Undiluted (0 mL)', mEn: '🧪 Moderate Dilution', hEn: '💧 High Dilution (900 mL)'
    },
    challenge: {
      qAr: 'أي قيمة pH تمثل محلولاً حمضياً قوياً؟',
      qEn: 'Which pH value represents a strongly acidic solution?',
      oAr: ['pH = 1.5', 'pH = 7.0', 'pH = 13.0'],
      oEn: ['pH = 1.5', 'pH = 7.0', 'pH = 13.0'],
      ans: 0,
      explainAr: 'كلما انخفضت قيمة pH دون 7 زادت الحموضة وتركيز أيونات الهيدروجين.',
      explainEn: 'Lower pH values below 7 indicate stronger acidity and higher [H⁺].'
    }
  },

  spectro: {
    engineType: 'chemistry',
    palette: { c1: '#ec4899', c2: '#831843', icon: '🌈' },
    variables: [
      { key: 'v1', labelAr: 'الطول الموجي (λ)', labelEn: 'Wavelength (λ)', unit: 'nm', unitAr: 'nm', unitEn: 'nm', min: 380, max: 750, default: 520, step: 10 },
      { key: 'v2', labelAr: 'تركيز العينة (c)', labelEn: 'Sample Concentration (c)', unit: 'mM', unitAr: 'mM', unitEn: 'mM', min: 1, max: 50, default: 15, step: 1 }
    ],
    formula: {
      ar: 'قانون بير-لامبرت للقياس الطيفي: A = ε · b · c',
      en: 'Beer-Lambert Law for Spectrophotometry: A = ε · b · c',
      expression: 'A = 0.035 × c'
    },
    presets: {
      lAr: '🟣 طيف بنفسجي (420nm)', mAr: '🟢 طيف أخضر (540nm)', hAr: '🔴 طيف أحمر (680nm)',
      lEn: '🟣 Violet (420nm)', mEn: '🟢 Green (540nm)', hEn: '🔴 Red (680nm)'
    },
    challenge: {
      qAr: 'حسب قانون بير-لامبرت (A = ε·b·c)، كيف تتغير الامتصاصية عند مضاعفة تركيز المحلول؟',
      qEn: 'By the Beer-Lambert Law (A = ε·b·c), how does absorbance change when concentration doubles?',
      oAr: ['تتضاعف طردياً', 'تنخفض للنصف', 'لا تتغير'],
      oEn: ['Doubles proportionally', 'Halves', 'Stays unchanged'],
      ans: 0,
      explainAr: 'الامتصاصية تتناسب طردياً مع تركيز المادة الممتصة في المحلول.',
      explainEn: 'Absorbance is directly proportional to solute concentration.'
    }
  },

  separation: {
    engineType: 'chemistry',
    palette: { c1: '#0891b2', c2: '#164e63', icon: '⚗️' },
    variables: [
      { key: 'v1', labelAr: 'مسافة جبهة المذيب (d_s)', labelEn: 'Solvent Front Distance', unit: 'cm', unitAr: 'cm', unitEn: 'cm', min: 2, max: 12, default: 8, step: 0.5 },
      { key: 'v2', labelAr: 'قطبية الطور المتحرك', labelEn: 'Mobile Phase Polarity', unit: '%', unitAr: '%', unitEn: '%', min: 10, max: 100, default: 55, step: 5 }
    ],
    formula: {
      ar: 'فصل المخاليط والكروماتوغرافيا: معامل الإعاقة Rf = مسافة الصبغة ÷ مسافة المذيب',
      en: 'Chromatography & Separation: Retention Factor Rf = d_spot / d_solvent',
      expression: 'd_spot = d_solvent × Rf(polarity)'
    },
    presets: {
      lAr: '🧪 بداية الفصل (3cm)', mAr: '⚗️ فصل قياسي (8cm)', hAr: '🌈 فصل كامل (12cm)',
      lEn: '🧪 Early Run (3cm)', mEn: '⚗️ Standard (8cm)', hEn: '🌈 Full Run (12cm)'
    },
    challenge: {
      qAr: 'على أي خاصية فيزيائية تعتمد عملية التقطير لفصل خليط من سائلين؟',
      qEn: 'Which physical property enables distillation to separate a liquid mixture?',
      oAr: ['اختلاف اللون', 'اختلاف درجات الغليان', 'اختلاف المغناطيسية'],
      oEn: ['Difference in color', 'Difference in boiling points', 'Difference in magnetism'],
      ans: 1,
      explainAr: 'يتبخر السائل ذو درجة الغليان الأقل أولاً ثم يُكثّف ويُجمع نقياً.',
      explainEn: 'The component with the lower boiling point vaporizes first and is condensed separately.'
    }
  },

  electrochem: {
    engineType: 'chemistry',
    palette: { c1: '#eab308', c2: '#713f12', icon: '🔋' },
    variables: [
      { key: 'v1', labelAr: 'تركيز الأيونات', labelEn: 'Ion Concentration', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.1, max: 2.0, default: 1.0, step: 0.1 },
      { key: 'v2', labelAr: 'الجهد القياسي للخلية (E°)', labelEn: 'Standard Cell Potential (E°)', unit: 'V', unitAr: 'V', unitEn: 'V', min: 0.2, max: 3.0, default: 1.1, step: 0.1 }
    ],
    formula: {
      ar: 'معادلة نيرنست للكيمياء الكهربائية: E = E° + 0.059 · log([Ion])',
      en: 'Nernst Equation for Electrochemistry: E = E° + 0.059 · log([Ion])',
      expression: 'E = E0 + 0.059 × log10(C)'
    },
    presets: {
      lAr: '🔋 خلية ضعيفة', mAr: '🔋 خلية قياسية (1.1V)', hAr: '⚡ جهد خلية عالٍ',
      lEn: '🔋 Low EMF', mEn: '🔋 Standard Cell (1.1V)', hEn: '⚡ High Cell EMF'
    },
    challenge: {
      qAr: 'في الخلية الجلفانية، أين تحدث عملية الأكسدة (فقد الإلكترونات)؟',
      qEn: 'In a galvanic cell, at which electrode does oxidation (loss of electrons) occur?',
      oAr: ['عند المصعد (الأنود)', 'عند المهبط (الكاثود)', 'في القنطرة الملحية'],
      oEn: ['At the Anode', 'At the Cathode', 'In the salt bridge'],
      ans: 0,
      explainAr: 'تحدث الأكسدة دائماً عند الأنود وتنتقل الإلكترونات منه نحو الكاثود.',
      explainEn: 'Oxidation always occurs at the anode, sending electrons toward the cathode.'
    }
  },

  flame: {
    engineType: 'classification',
    palette: { c1: '#ef4444', c2: '#7f1d1d', icon: '🔥' },
    variables: [
      { key: 'v1', labelAr: 'الأيون المعدني (1:Li · 2:Na · 3:K · 4:Cu · 5:Ba · 6:Sr)', labelEn: 'Metal Ion (1:Li · 2:Na · 3:K · 4:Cu · 5:Ba · 6:Sr)', unit: '#', unitAr: '#', unitEn: '#', min: 1, max: 6, default: 4, step: 1 },
      { key: 'v2', labelAr: 'تركيز محلول الملح', labelEn: 'Salt Solution Concentration', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.1, max: 2.0, default: 1.0, step: 0.1 }
    ],
    formula: {
      ar: 'اختبار اللهب والطيف الذري: طاقة الفوتون المنبعث E = h·c ÷ λ (إلكترون فولت)',
      en: 'Flame Test Emission Spectrum: Emitted Photon Energy E = h·c / λ (eV)',
      expression: 'E(eV) = 1239.84 / λ(nm)'
    },
    presets: {
      lAr: '🔴 ليثيوم Li⁺ (671nm)', mAr: '🟢 نحاس Cu²⁺ (515nm)', hAr: '🔴 سترونتيوم Sr²⁺ (650nm)',
      lEn: '🔴 Lithium Li⁺', mEn: '🟢 Copper Cu²⁺', hEn: '🔴 Strontium Sr²⁺'
    },
    challenge: {
      qAr: 'ما سبب ظهور ألوان مميزة ومختلفة لكل فلز في اختبار اللهب؟',
      qEn: 'Why does each metal ion produce a distinct flame color?',
      oAr: ['اختلاف كتلة السلك', 'فروق الطاقة المميزة بين مستويات الإلكترونات في كل عنصر', 'حرارة الهواء فقط'],
      oEn: ['Wire mass differences', 'Unique quantized energy transitions of each element', 'Air temperature only'],
      ans: 1,
      explainAr: 'عودة الإلكترونات المثارة لمستويات أقل تطلق فوتونات بأطوال موجية مميزة لكل عنصر.',
      explainEn: 'Relaxing electrons emit photons whose wavelengths uniquely fingerprint each element.'
    }
  },

  radicals: {
    engineType: 'classification',
    palette: { c1: '#f43f5e', c2: '#881337', icon: '💧' },
    variables: [
      { key: 'v1', labelAr: 'حجم الكاشف المضاف', labelEn: 'Reagent Volume Added', unit: 'mL', unitAr: 'mL', unitEn: 'mL', min: 0, max: 20, default: 6, step: 1 },
      { key: 'v2', labelAr: 'تركيز العينة المجهولة', labelEn: 'Unknown Sample Conc.', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.1, max: 2.0, default: 1.0, step: 0.1 }
    ],
    formula: {
      ar: 'التحليل النوعي للأيونات والغازات: نسبة الترسيب والكشف = 100 × (V·C) ÷ (V·C + 4)',
      en: 'Qualitative Ion & Gas Analysis: Precipitate Yield = 100 × (V·C) / (V·C + 4)',
      expression: 'Yield% = 100 × (V×C) / (V×C + 4)'
    },
    presets: {
      lAr: '💧 بداية الإضافة', mAr: '🧪 كشف نوعي معتدل', hAr: '🎯 ترسيب/كشف مؤكد',
      lEn: '💧 Initial Drop', mEn: '🧪 Qualitative Test', hEn: '🎯 Confirmed Precipitate'
    },
    challenge: {
      qAr: 'ما الغاز المتصاعد عند إضافة حمض مخفف إلى ملح الكربونات؟',
      qEn: 'Which gas evolves when dilute acid is added to a carbonate salt?',
      oAr: ['الأكسجين (O₂)', 'ثاني أكسيد الكربون (CO₂)', 'النيتروجين (N₂)'],
      oEn: ['Oxygen (O₂)', 'Carbon dioxide (CO₂)', 'Nitrogen (N₂)'],
      ans: 1,
      explainAr: 'يتفاعل الكربونات مع الحمض مطلقاً غاز CO₂ الذي يعكّر ماء الجير الرائق.',
      explainEn: 'Carbonates react with acid to release CO₂ gas, which turns limewater milky.'
    }
  },

  organic: {
    engineType: 'chemistry',
    palette: { c1: '#e11d48', c2: '#881337', icon: '⬡' },
    variables: [
      { key: 'v1', labelAr: 'تركيز المتفاعل العضوي', labelEn: 'Organic Reactant Conc.', unit: 'M', unitAr: 'M', unitEn: 'M', min: 0.2, max: 3.0, default: 1.2, step: 0.2 },
      { key: 'v2', labelAr: 'زمن التفاعل', labelEn: 'Reaction Time', unit: 'min', unitAr: 'min', unitEn: 'min', min: 5, max: 60, default: 25, step: 5 }
    ],
    formula: {
      ar: 'حركية التفاعلات العضوية: نسبة التحوّل = 100 × (1 − e^(−0.045·C·t))',
      en: 'Organic Reaction Conversion: Yield% = 100 × (1 − e^(−0.045·C·t))',
      expression: 'Yield% = 100 × (1 - exp(-0.045 × C × t))'
    },
    presets: {
      lAr: '🧪 تركيز خفيف', mAr: '⚗️ تفاعل قياسي', hAr: '🎯 تحوّل عضوي عالٍ',
      lEn: '🧪 Low Conc.', mEn: '⚗️ Standard Run', hEn: '🎯 High Conversion'
    },
    challenge: {
      qAr: 'ما العنصر الأساسي الذي يشكّل الهيكل الرئيسي لجميع المركبات العضوية؟',
      qEn: 'Which element forms the structural backbone of all organic compounds?',
      oAr: ['الحديد (Fe)', 'الكربون (C)', 'الصوديوم (Na)'],
      oEn: ['Iron (Fe)', 'Carbon (C)', 'Sodium (Na)'],
      ans: 1,
      explainAr: 'تستطيع ذرة الكربون تكوين أربع روابط تساهمية وبناء سلاسل وحلقات متنوعة.',
      explainEn: 'Carbon forms four covalent bonds, enabling diverse chains and rings.'
    }
  },

  safety: {
    engineType: 'classification',
    palette: { c1: '#16a34a', c2: '#14532d', icon: '🥽' },
    variables: [
      { key: 'v1', labelAr: 'مستوى الخطورة الكيميائية', labelEn: 'Chemical Hazard Level', unit: 'lvl', unitAr: 'مستوى', unitEn: 'lvl', min: 1, max: 4, default: 2, step: 1 },
      { key: 'v2', labelAr: 'جاهزية معدات الوقاية (PPE)', labelEn: 'PPE Readiness', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 90, step: 10 }
    ],
    formula: {
      ar: 'بروتوكولات السلامة المخبرية: الجاهزية الآمنة ≥ 80% من معدات الوقاية الشخصية',
      en: 'Lab Safety Protocols: Safe Lab threshold ≥ 80% PPE Readiness',
      expression: 'Safe = (PPE >= 80%)'
    },
    presets: {
      lAr: '⚠️ خطورة منخفضة', mAr: '🥽 فحص الوقاية القياسي', hAr: '🚨 خطورة عالية',
      lEn: '⚠️ Low Hazard', mEn: '🥽 Standard PPE Check', hEn: '🚨 High Hazard'
    },
    challenge: {
      qAr: 'ما أول إجراء صحيح عند تخفيف حمض مركز بالماء في المختبر؟',
      qEn: 'What is the proper procedure when diluting a concentrated acid with water?',
      oAr: ['إضافة الماء فوق الحمض بسرعة', 'إضافة الحمض ببطء إلى الماء مع التحريك', 'تسخين الحمض أولاً'],
      oEn: ['Pour water rapidly into acid', 'Add acid slowly to water while stirring', 'Heat the acid first'],
      ans: 1,
      explainAr: 'تضاف كمية صغيرة من الحمض ببطء إلى الماء لتشتيت الحرارة ومنع التناثر.',
      explainEn: 'Always add acid slowly to water so the larger water volume absorbs heat safely.'
    }
  },

  solubility: {
    engineType: 'chemistry',
    palette: { c1: '#0284c7', c2: '#1e3a8a', icon: '🧂' },
    variables: [
      { key: 'v1', labelAr: 'كتلة المذاب (NaCl)', labelEn: 'Solute Mass (NaCl)', unit: 'g', unitAr: 'g', unitEn: 'g', min: 0, max: 250, default: 40, step: 5 },
      { key: 'v2', labelAr: 'حجم الماء المقطر', labelEn: 'Distilled Water Volume', unit: 'mL', unitAr: 'mL', unitEn: 'mL', min: 100, max: 1000, default: 500, step: 50 }
    ],
    formula: {
      ar: 'التركيز المولاري والذائبية: M = (m / 58.44) ÷ V(L) · حد الإشباع 36g/100mL',
      en: 'Molarity & Solubility: M = (m / 58.44) / V(L) · Saturation 36g/100mL',
      expression: 'M = (min(m, 0.36×V) / 58.44) / (V / 1000)'
    },
    presets: {
      lAr: '💧 محلول مخفف', mAr: '🧂 محلول مركز', hAr: '❄️ إشباع وتكوين راسب',
      lEn: '💧 Dilute', mEn: '🧂 Concentrated', hEn: '❄️ Saturated + Solid'
    },
    challenge: {
      qAr: 'ماذا يحدث عند إضافة ملح طعام يتجاوز حد الإشباع (36 g لكل 100 mL ماء عند 25°C)؟',
      qEn: 'What happens when added NaCl exceeds the saturation limit (36 g per 100 mL at 25°C)?',
      oAr: ['يختفي الماء', 'يتكوّن راسب صلب في القاع ولا يزداد التركيز', 'يتحول الملح إلى غاز'],
      oEn: ['Water disappears', 'Solid precipitate forms at the bottom and concentration caps', 'Salt turns to gas'],
      ans: 1,
      explainAr: 'بعد الوصول إلى حد الإشباع يترسب الملح الزائد ويبقى تركيز المحلول المشبع ثابتاً.',
      explainEn: 'Beyond saturation, excess salt precipitates while dissolved concentration stays constant.'
    }
  },

  projectile: {
    engineType: 'physics',
    palette: { c1: '#f97316', c2: '#7c2d12', icon: '🎯' },
    variables: [
      { key: 'v1', labelAr: 'السرعة الابتدائية (v₀)', labelEn: 'Initial Velocity (v₀)', unit: 'm/s', unitAr: 'm/s', unitEn: 'm/s', min: 5, max: 50, default: 25, step: 1 },
      { key: 'v2', labelAr: 'زاوية الإطلاق (θ)', labelEn: 'Launch Angle (θ)', unit: '°', unitAr: '°', unitEn: '°', min: 10, max: 85, default: 45, step: 5 }
    ],
    formula: {
      ar: 'حركة المقذوفات: المدى الأفقي R = (v₀² · sin 2θ) ÷ g',
      en: 'Projectile Motion: Horizontal Range R = (v₀² · sin 2θ) / g',
      expression: 'R = (v0^2 × sin(2θ)) / 9.81'
    },
    presets: {
      lAr: '🎯 رمية قريبة', mAr: '🏆 أقصى مدى (45°)', hAr: '🚀 رمية بعيدة سريعة',
      lEn: '🎯 Short Shot', mEn: '🏆 Max Range (45°)', hEn: '🚀 High Speed'
    },
    challenge: {
      qAr: 'ما زاوية الإطلاق التي تعطي أقصى مدى أفقي لمقذوف مع إهمال مقاومة الهواء؟',
      qEn: 'Which launch angle yields the maximum horizontal range (ignoring air resistance)?',
      oAr: ['15°', '45°', '85°'],
      oEn: ['15°', '45°', '85°'],
      ans: 1,
      explainAr: 'عند الزاوية 45° تكون قيمة sin(2θ) = sin(90°) = 1 وهي أعلى قيمة ممكنة.',
      explainEn: 'At 45°, sin(2θ) = sin(90°) = 1, maximizing the horizontal range.'
    }
  },

  pendulum: {
    engineType: 'physics',
    palette: { c1: '#d97706', c2: '#78350f', icon: '🕰️' },
    variables: [
      { key: 'v1', labelAr: 'طول خيط البندول (L)', labelEn: 'Pendulum Length (L)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 0.2, max: 4.0, default: 1.0, step: 0.1 },
      { key: 'v2', labelAr: 'تسارع الجاذبية (g)', labelEn: 'Gravity (g)', unit: 'm/s²', unitAr: 'm/s²', unitEn: 'm/s²', min: 1.6, max: 20, default: 9.8, step: 0.2 }
    ],
    formula: {
      ar: 'الزمن الدوري للبندول البسيط: T = 2π √(L ÷ g)',
      en: 'Simple Pendulum Period: T = 2π √(L / g)',
      expression: 'T = 2π × sqrt(L / g)'
    },
    presets: {
      lAr: '⚡ خيط قصير (سريع)', mAr: '🕰️ بندول قياسي (1m)', hAr: '🐢 خيط طويل (بطيء)',
      lEn: '⚡ Short String', mEn: '🕰️ Standard (1m)', hEn: '🐢 Long String'
    },
    challenge: {
      qAr: 'ما العامل الذي يزيد الزمن الدوري للبندول البسيط (يجعله أبطأ)؟',
      qEn: 'Which change increases the period of a simple pendulum (making it swing slower)?',
      oAr: ['زيادة طول الخيط (L)', 'زيادة كتلة الكرة', 'زيادة لون الخيط'],
      oEn: ['Increasing string length (L)', 'Increasing bob mass', 'Changing string color'],
      ans: 0,
      explainAr: 'الزمن الدوري يتناسب طردياً مع الجذر التربيعي لطول الخيط ولا يعتمد على الكتلة.',
      explainEn: 'Period scales with √L and is independent of the bob mass.'
    }
  },

  hooke: {
    engineType: 'physics',
    palette: { c1: '#ca8a04', c2: '#713f12', icon: '🌀' },
    variables: [
      { key: 'v1', labelAr: 'ثابت النابض (k)', labelEn: 'Spring Constant (k)', unit: 'N/m', unitAr: 'N/m', unitEn: 'N/m', min: 10, max: 200, default: 50, step: 10 },
      { key: 'v2', labelAr: 'الاستطالة (x)', labelEn: 'Displacement (x)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 0.05, max: 1.0, default: 0.3, step: 0.05 }
    ],
    formula: {
      ar: 'قانون هوك للمرونة: F = k · x · طاقة الوضع المرونية U = ½kx²',
      en: "Hooke's Law: F = k · x · Elastic Potential Energy U = ½kx²",
      expression: 'F = k × x'
    },
    presets: {
      lAr: '🌀 نابض مرن خفيف', mAr: '⚖️ شد متوسط', hAr: '💪 نابض قاسٍ جداً',
      lEn: '🌀 Soft Spring', mEn: '⚖️ Medium Tension', hEn: '💪 Stiff Spring'
    },
    challenge: {
      qAr: 'نابض ثابته k = 50 N/m واستطال بمقدار 0.4 m، كم تبلغ قوة الشد F؟',
      qEn: 'A spring with k = 50 N/m stretches by 0.4 m. What is the restoring force F?',
      oAr: ['10 N', '20 N', '125 N'],
      oEn: ['10 N', '20 N', '125 N'],
      ans: 1,
      explainAr: 'بتطبيق قانون هوك F = k × x = 50 × 0.4 = 20 نيوتن.',
      explainEn: 'By Hooke Law, F = k × x = 50 × 0.4 = 20 N.'
    }
  },

  friction: {
    engineType: 'physics',
    palette: { c1: '#b45309', c2: '#451a03', icon: '🛑' },
    variables: [
      { key: 'v1', labelAr: 'القوة المطبقة (F)', labelEn: 'Applied Force (F)', unit: 'N', unitAr: 'N', unitEn: 'N', min: 0, max: 100, default: 40, step: 5 },
      { key: 'v2', labelAr: 'معامل الاحتكاك (μ)', labelEn: 'Friction Coefficient (μ)', unit: 'μ', unitAr: 'μ', unitEn: 'μ', min: 0.05, max: 0.9, default: 0.3, step: 0.05 }
    ],
    formula: {
      ar: 'قوة الاحتكاك: f = μ · N · يبدأ الجسم بالحركة عندما F > f',
      en: 'Friction Force: f = μ · N · Motion starts when F > f',
      expression: 'f = μ × 98'
    },
    presets: {
      lAr: '🛑 ساكن (احتكاك سكوني)', mAr: '⚖️ على وشك الحركة', hAr: '🔥 دفع قوي (حركة)',
      lEn: '🛑 Static Rest', mEn: '⚖️ Threshold', hEn: '🔥 Push & Move'
    },
    challenge: {
      qAr: 'متى يبدأ صندوق ساكن بالحركة على سطح خشن؟',
      qEn: 'When does a stationary crate begin to slide on a rough surface?',
      oAr: ['عندما تكون القوة المطبقة أقل من الاحتكاك', 'عندما تتجاوز القوة المطبقة أقصى قوة احتكاك سكوني', 'عندما تساوي القوة صفراً'],
      oEn: ['When applied force is less than friction', 'When applied force exceeds max static friction', 'When force is zero'],
      ans: 1,
      explainAr: 'يلزم التغلب على قوة الاحتكاك السكوني العظمى (F > μN) لبدء الحركة.',
      explainEn: 'Applied force must overcome maximum static friction (F > μN) to initiate motion.'
    }
  },

  collision: {
    engineType: 'physics',
    palette: { c1: '#ea580c', c2: '#7c2d12', icon: '💥' },
    variables: [
      { key: 'v1', labelAr: 'سرعة الجسم الأول (v₁)', labelEn: 'Velocity of Mass 1 (v₁)', unit: 'm/s', unitAr: 'm/s', unitEn: 'm/s', min: 1, max: 20, default: 8, step: 1 },
      { key: 'v2', labelAr: 'كتلة الجسم الثاني (m₂)', labelEn: 'Mass 2 (m₂)', unit: 'kg', unitAr: 'kg', unitEn: 'kg', min: 1, max: 20, default: 5, step: 1 }
    ],
    formula: {
      ar: 'حفظ الزخم الخطي في التصادمات: p = m₁v₁ + m₂v₂',
      en: 'Conservation of Linear Momentum: p = m₁v₁ + m₂v₂',
      expression: 'p = 5×v1 + 2×m2'
    },
    presets: {
      lAr: '🎱 تصادم خفيف', mAr: '💥 تصادم متوسط', hAr: '🚀 تصادم عالي الزخم',
      lEn: '🎱 Light Impact', mEn: '💥 Medium Impact', hEn: '🚀 High Momentum'
    },
    challenge: {
      qAr: 'ما الكمية الفيزيائية المحفوظة دائماً في أي نظام معزول أثناء التصادم؟',
      qEn: 'Which physical quantity is always conserved in any isolated collision?',
      oAr: ['الزخم الخطي الكلي', 'درجة الحرارة', 'الحجم فقط'],
      oEn: ['Total linear momentum', 'Temperature', 'Volume only'],
      ans: 0,
      explainAr: 'ينص قانون حفظ الزخم على أن مجموع الزخم قبل التصادم يساوي مجموعه بعده في النظام المعزول.',
      explainEn: 'Total linear momentum before and after an isolated collision always remains equal.'
    }
  },

  torque: {
    engineType: 'physics',
    palette: { c1: '#d97706', c2: '#78350f', icon: '⚖️' },
    variables: [
      { key: 'v1', labelAr: 'القوة العمودية (F)', labelEn: 'Perpendicular Force (F)', unit: 'N', unitAr: 'N', unitEn: 'N', min: 5, max: 100, default: 30, step: 5 },
      { key: 'v2', labelAr: 'ذراع القوة (r)', labelEn: 'Lever Arm (r)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 0.2, max: 4.0, default: 1.5, step: 0.1 }
    ],
    formula: {
      ar: 'عزم الدوران والاتزان: τ = r × F (نيوتن·متر)',
      en: 'Torque & Equilibrium: τ = r × F (N·m)',
      expression: 'τ = F × r'
    },
    presets: {
      lAr: '⚖️ عزم خفيف', mAr: '⚖️ اتزان الرافعة', hAr: '💪 عزم دوران قوي',
      lEn: '⚖️ Low Torque', mEn: '⚖️ Balanced Lever', hEn: '💪 Strong Torque'
    },
    challenge: {
      qAr: 'لماذا يوضع مقبض الباب في الطرف الأبعد عن المفصلات؟',
      qEn: 'Why is a door handle placed farthest from the hinges?',
      oAr: ['لتقليل ذراع القوة', 'لزيادة ذراع القوة (r) وتوليد عزم أكبر بقوة أقل', 'لجعل الباب أثقل'],
      oEn: ['To shorten the lever arm', 'To maximize lever arm (r) for greater torque with less force', 'To add weight'],
      ans: 1,
      explainAr: 'بما أن العزم τ = r × F، فإن زيادة الذراع r تعطي عزماً أكبر بنفس القوة.',
      explainEn: 'Since τ = r × F, a larger lever arm r produces more torque for the same force.'
    }
  },

  energy: {
    engineType: 'physics',
    palette: { c1: '#16a34a', c2: '#14532d', icon: '⚡' },
    variables: [
      { key: 'v1', labelAr: 'الارتفاع (h)', labelEn: 'Height (h)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 0, max: 20, default: 10, step: 1 },
      { key: 'v2', labelAr: 'كتلة الجسم (m)', labelEn: 'Mass (m)', unit: 'kg', unitAr: 'kg', unitEn: 'kg', min: 1, max: 50, default: 10, step: 1 }
    ],
    formula: {
      ar: 'حفظ الطاقة الميكانيكية: PE = m·g·h · KE = ½mv²',
      en: 'Conservation of Mechanical Energy: PE = m·g·h · KE = ½mv²',
      expression: 'PE = m × 9.81 × h'
    },
    presets: {
      lAr: '⬇️ ارتفاع منخفض', mAr: '⚡ طاقة متوسطة', hAr: '🏔️ قمة المسار (أقصى PE)',
      lEn: '⬇️ Low Height', mEn: '⚡ Mid Energy', hEn: '🏔️ Peak PE'
    },
    challenge: {
      qAr: 'عندما ينزلق متزلج من أعلى مسار أملس نحو أسفله، كيف تتحول الطاقة؟',
      qEn: 'As a skater drops down a frictionless ramp, how does energy transform?',
      oAr: ['من طاقة وضع إلى طاقة حركية', 'تختفي الطاقة كلياً', 'تزداد الكتلة'],
      oEn: ['Potential energy converts to kinetic energy', 'Energy vanishes', 'Mass increases'],
      ans: 0,
      explainAr: 'مع انخفاض الارتفاع تتحول طاقة الوضع الجاذبية تدريجياً إلى طاقة حركية مع حفظ المجموع.',
      explainEn: 'As height drops, gravitational potential energy converts into kinetic energy.'
    }
  },

  gravity: {
    engineType: 'physics',
    palette: { c1: '#4f46e5', c2: '#1e1b4b', icon: '🪐' },
    variables: [
      { key: 'v1', labelAr: 'كتلة الجسمين (m)', labelEn: 'Masses (m)', unit: 'kg', unitAr: 'kg', unitEn: 'kg', min: 10, max: 500, default: 100, step: 10 },
      { key: 'v2', labelAr: 'المسافة بين المركزين (r)', labelEn: 'Distance (r)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 1, max: 20, default: 5, step: 1 }
    ],
    formula: {
      ar: 'قانون الجذب العام لنيوتن: F = G · (m₁m₂) ÷ r²',
      en: "Newton's Law of Gravitation: F = G · (m₁m₂) / r²",
      expression: 'F = (6.67 × m^2) / r^2'
    },
    presets: {
      lAr: '🪐 كتل صغيرة', mAr: '🌍 جذب متوازن', hAr: '🌌 كتل ضخمة وجذب قوي',
      lEn: '🪐 Small Masses', mEn: '🌍 Balanced Gravity', hEn: '🌌 Strong Gravity'
    },
    challenge: {
      qAr: 'إذا تضاعفت المسافة (r) بين جسمين، ماذا يحدث لقوة الجاذبية بينهما؟',
      qEn: 'If the distance (r) between two masses doubles, what happens to gravitational force?',
      oAr: ['تقل إلى الربع (1/4)', 'تتضاعف مرتين', 'تبقى ثابتة'],
      oEn: ['Drops to one-quarter (1/4)', 'Doubles', 'Stays constant'],
      ans: 0,
      explainAr: 'قوة الجاذبية تتناسب عكسياً مع مربع المسافة (1/r²).',
      explainEn: 'Gravity follows an inverse-square law (1/r²), so doubling r quarters the force.'
    }
  },

  fluid: {
    engineType: 'physics',
    palette: { c1: '#0284c7', c2: '#0c4a6e', icon: '💧' },
    variables: [
      { key: 'v1', labelAr: 'كثافة المائع (ρ)', labelEn: 'Fluid Density (ρ)', unit: 'kg/m³', unitAr: 'kg/m³', unitEn: 'kg/m³', min: 600, max: 2000, default: 1000, step: 50 },
      { key: 'v2', labelAr: 'العمق (h)', labelEn: 'Depth (h)', unit: 'm', unitAr: 'm', unitEn: 'm', min: 1, max: 30, default: 10, step: 1 }
    ],
    formula: {
      ar: 'ضغط الموائع والطفو: P = ρ · g · h (كيلو باسكال)',
      en: 'Fluid Pressure & Buoyancy: P = ρ · g · h (kPa)',
      expression: 'P = (ρ × 9.81 × h) / 1000'
    },
    presets: {
      lAr: '🛟 مائع خفيف (يطفو)', mAr: '💧 ماء نقي (1000)', hAr: '⬇️ مائع كثيف (ضغط عالٍ)',
      lEn: '🛟 Light Fluid', mEn: '💧 Pure Water (1000)', hEn: '⬇️ Dense Fluid'
    },
    challenge: {
      qAr: 'كيف يتغير ضغط المائع كلما غصنا إلى عمق أكبر؟',
      qEn: 'How does fluid pressure change as you dive deeper underwater?',
      oAr: ['يزداد طردياً مع العمق', 'يقل تدريجياً', 'يصبح صفراً'],
      oEn: ['Increases linearly with depth', 'Decreases gradually', 'Becomes zero'],
      ans: 0,
      explainAr: 'وفق المعادلة P = ρ·g·h يزداد الضغط الهيدروستاتيكي طردياً مع العمق h.',
      explainEn: 'By P = ρ·g·h, hydrostatic pressure rises linearly with depth h.'
    }
  },

  coulomb: {
    engineType: 'circuit',
    palette: { c1: '#eab308', c2: '#713f12', icon: '⚡' },
    variables: [
      { key: 'v1', labelAr: 'مقدار الشحنة (q)', labelEn: 'Electric Charge (q)', unit: 'μC', unitAr: 'μC', unitEn: 'μC', min: 1, max: 20, default: 6, step: 1 },
      { key: 'v2', labelAr: 'المسافة بين الشحنتين (r)', labelEn: 'Distance (r)', unit: 'cm', unitAr: 'cm', unitEn: 'cm', min: 2, max: 30, default: 10, step: 1 }
    ],
    formula: {
      ar: 'قانون كولوم للقوى الكهروستاتيكية: F = k · (q₁q₂) ÷ r²',
      en: "Coulomb's Law: F = k · (q₁q₂) / r²",
      expression: 'F = (8.99 × q^2) / r^2'
    },
    presets: {
      lAr: '⚡ شحنة خفيفة', mAr: '⚡ مجال متوازن', hAr: '⚡ قوة كهروستاتيكية عالية',
      lEn: '⚡ Small Charge', mEn: '⚡ Balanced Field', hEn: '⚡ High Force'
    },
    challenge: {
      qAr: 'ما نوع القوة المتبادلة بين شحنتين كهربائيتين متشابهتين في الإشارة؟',
      qEn: 'What type of electrostatic force acts between two like charges?',
      oAr: ['قوة تجاذب', 'قوة تنافر', 'لا توجد قوة'],
      oEn: ['Attraction', 'Repulsion', 'No force'],
      ans: 1,
      explainAr: 'الشحنات المتشابهة تتنافر بينما الشحنات المختلفة تتجاذب وفق قانون كولوم.',
      explainEn: 'Like charges repel and opposite charges attract according to Coulomb Law.'
    }
  },

  capacitor: {
    engineType: 'circuit',
    palette: { c1: '#06b6d4', c2: '#164e63', icon: '🔌' },
    variables: [
      { key: 'v1', labelAr: 'سعة المكثف (C)', labelEn: 'Capacitance (C)', unit: 'μF', unitAr: 'μF', unitEn: 'μF', min: 10, max: 500, default: 100, step: 10 },
      { key: 'v2', labelAr: 'جهد الشحن (V)', labelEn: 'Charging Voltage (V)', unit: 'V', unitAr: 'V', unitEn: 'V', min: 1, max: 24, default: 12, step: 1 }
    ],
    formula: {
      ar: 'المكثف الكهربائي: الشحنة Q = C·V · الطاقة المختزنة E = ½CV²',
      en: 'Capacitor: Charge Q = C·V · Stored Energy E = ½CV²',
      expression: 'E = 0.5 × C × V^2 / 1000'
    },
    presets: {
      lAr: '🔌 تفريغ المكثف', mAr: '🔋 شحن متوسط', hAr: '⚡ شحن كامل',
      lEn: '🔌 Discharge', mEn: '🔋 Half Charge', hEn: '⚡ Full Charge'
    },
    challenge: {
      qAr: 'إذا تضاعف الجهد (V) على مكثف ثابت السعة، كم مرة تتضاعف الطاقة المختزنة فيه (E = ½CV²)؟',
      qEn: 'If voltage V across a fixed capacitor doubles, how does stored energy (E = ½CV²) change?',
      oAr: ['تتضاعف مرتين', 'تتضاعف 4 مرات', 'تبقى ثابتة'],
      oEn: ['Doubles (2x)', 'Quadruples (4x)', 'Stays constant'],
      ans: 1,
      explainAr: 'الطاقة المختزنة تتناسب مع مربع الجهد (V²)، لذا مضاعفة الجهد ترفع الطاقة 4 مرات.',
      explainEn: 'Stored energy scales with V², so doubling voltage quadruples stored energy.'
    }
  },

  magnetism: {
    engineType: 'circuit',
    palette: { c1: '#ef4444', c2: '#7f1d1d', icon: '🧲' },
    variables: [
      { key: 'v1', labelAr: 'شدة التيار / سرعة المغناطيس', labelEn: 'Current / Magnet Speed', unit: 'A', unitAr: 'A', unitEn: 'A', min: 1, max: 20, default: 8, step: 1 },
      { key: 'v2', labelAr: 'عدد لفات الملف (N)', labelEn: 'Coil Turns (N)', unit: 'turns', unitAr: 'لفات', unitEn: 'turns', min: 10, max: 200, default: 60, step: 10 }
    ],
    formula: {
      ar: 'قانون فاراداي للحث الكهرومغناطيسي: ε = -N · (ΔΦ / Δt)',
      en: "Faraday's Law of Induction: ε = -N · (ΔΦ / Δt)",
      expression: 'B = 0.004 × I × N'
    },
    presets: {
      lAr: '🧲 مغناطيس بطيء', mAr: '🔄 حركة متوسطة', hAr: '⚡ حث كهربائي قوي',
      lEn: '🧲 Slow Flux', mEn: '🔄 Medium Flux', hEn: '⚡ Strong Induction'
    },
    challenge: {
      qAr: 'وفق قانون فاراداي، كيف يمكن زيادة القوة الدافعة الكهربائية المستحثة في ملف؟',
      qEn: "By Faraday's Law, how can you increase the induced EMF in a coil?",
      oAr: ['زيادة عدد لفات الملف أو سرعة حركة المغناطيس', 'إبقاء المغناطيس ساكناً تماماً', 'إزالة الملف'],
      oEn: ['Increase coil turns or magnet speed', 'Keep the magnet stationary', 'Remove the coil'],
      ans: 0,
      explainAr: 'تتناسب القوة الدافعة المستحثة طردياً مع عدد اللفات N ومعدل تغير الفيض المغناطيسي.',
      explainEn: 'Induced EMF scales directly with coil turns N and the rate of magnetic flux change.'
    }
  },

  ohm: {
    engineType: 'circuit',
    palette: { c1: '#f59e0b', c2: '#78350f', icon: '⚡' },
    variables: [
      { key: 'v1', labelAr: 'الجهد الكهربائي (V)', labelEn: 'Voltage (V)', unit: 'V', unitAr: 'V', unitEn: 'V', min: 1, max: 24, default: 12, step: 0.5 },
      { key: 'v2', labelAr: 'المقاومة الكهربائية (R)', labelEn: 'Resistance (R)', unit: 'Ω', unitAr: 'Ω', unitEn: 'Ω', min: 2, max: 50, default: 10, step: 1 }
    ],
    formula: {
      ar: 'قانون أوم: I = V ÷ R · القدرة الكهربائية: P = V × I (واط)',
      en: "Ohm's Law: I = V / R · Electrical Power: P = V × I (Watts)",
      expression: 'I = V / R; P = V × I'
    },
    presets: {
      lAr: '🔋 بطارية 6V (خفيف)', mAr: '💡 إغلاق دارة 12V', hAr: '⚡ جهد عالٍ 24V',
      lEn: '🔋 6V Battery', mEn: '💡 12V Circuit', hEn: '⚡ 24V High'
    },
    challenge: {
      qAr: 'حسب قانون أوم (I = V ÷ R)، ماذا يحدث للتيار عند مضاعفة الجهد مع ثبات المقاومة؟',
      qEn: "By Ohm's Law (I = V / R), doubling voltage at constant resistance makes current:",
      oAr: ['يقل للنصف', 'يتضاعف', 'يبقى ثابتاً'],
      oEn: ['Halve', 'Double', 'Stay constant'],
      ans: 1,
      explainAr: 'يتناسب التيار الكهربائي طردياً مع فرق الجهد عند ثبات المقاومة.',
      explainEn: 'Current is directly proportional to voltage when resistance is constant.'
    }
  },

  sound: {
    engineType: 'physics',
    palette: { c1: '#8b5cf6', c2: '#4c1d95', icon: '🔊' },
    variables: [
      { key: 'v1', labelAr: 'تردد الموجة الصوتية (f)', labelEn: 'Sound Frequency (f)', unit: 'Hz', unitAr: 'Hz', unitEn: 'Hz', min: 100, max: 1000, default: 440, step: 20 },
      { key: 'v2', labelAr: 'درجة حرارة الهواء (T)', labelEn: 'Air Temperature (T)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 0, max: 45, default: 20, step: 1 }
    ],
    formula: {
      ar: 'سرعة الصوت في الهواء: v = 331 + 0.6·T · الطول الموجي λ = v ÷ f',
      en: 'Speed of Sound: v = 331 + 0.6·T · Wavelength λ = v / f',
      expression: 'λ = (331 + 0.6×T) / f'
    },
    presets: {
      lAr: '🔈 نغمة غليظة (200Hz)', mAr: '🎵 نغمة قياسية (440Hz)', hAr: '🔊 نغمة حادة (850Hz)',
      lEn: '🔈 Low Pitch', mEn: '🎵 Standard A4 (440Hz)', hEn: '🔊 High Pitch'
    },
    challenge: {
      qAr: 'كيف تؤثر زيادة تردد الصوت على حدّة النغمة وطولها الموجي؟',
      qEn: 'How does increasing sound frequency affect pitch and wavelength?',
      oAr: ['تزداد الحدّة ويقل الطول الموجي', 'تنخفض الحدّة ويزداد الطول الموجي', 'لا يتغير شيء'],
      oEn: ['Pitch rises and wavelength shortens', 'Pitch drops and wavelength lengthens', 'Nothing changes'],
      ans: 0,
      explainAr: 'التردد الأعلى يعني صوتاً أكثر حدّة وطولاً موجياً أقصر لأن λ = v ÷ f.',
      explainEn: 'Higher frequency produces higher pitch and shorter wavelength (λ = v / f).'
    }
  },

  optics: {
    engineType: 'physics',
    palette: { c1: '#06b6d4', c2: '#0f172a', icon: '🔦' },
    variables: [
      { key: 'v1', labelAr: 'زاوية السقوط (θ₁)', labelEn: 'Incident Angle (θ₁)', unit: '°', unitAr: '°', unitEn: '°', min: 5, max: 80, default: 35, step: 5 },
      { key: 'v2', labelAr: 'معامل الانكسار (n)', labelEn: 'Refractive Index (n)', unit: 'n', unitAr: 'n', unitEn: 'n', min: 1.0, max: 2.4, default: 1.5, step: 0.1 }
    ],
    formula: {
      ar: 'قانون سنل في البصريات: n₁ sinθ₁ = n₂ sinθ₂',
      en: "Snell's Law in Optics: n₁ sinθ₁ = n₂ sinθ₂",
      expression: 'θ2 = arcsin(sin(θ1) / n)'
    },
    presets: {
      lAr: '🔦 سقوط عمودي (15°)', mAr: '🌈 انكسار واضح (40°)', hAr: '⚠️ زاوية كبيرة (75°)',
      lEn: '🔦 15° Ray', mEn: '🌈 40° Refract', hEn: '⚠️ 75° Steep'
    },
    challenge: {
      qAr: 'عندما ينتقل شعاع ضوئي من الهواء إلى الزجاج (معامل انكسار أعلى)، كيف ينكسر؟',
      qEn: 'When light enters glass (higher n) from air, which way does it refract?',
      oAr: ['مقترباً من العمود المقام', 'مبتعداً عن العمود المقام', 'لا ينكسر أبداً'],
      oEn: ['Toward the normal', 'Away from the normal', 'Never refracts'],
      ans: 0,
      explainAr: 'تبطؤ سرعة الضوء في الوسط الأكثر كثافة ضوئية فينكسر مقترباً من العمود المقام.',
      explainEn: 'Light slows down in a higher-index medium, bending toward the normal.'
    }
  },

  waves: {
    engineType: 'physics',
    palette: { c1: '#6366f1', c2: '#1e1b4b', icon: '🌊' },
    variables: [
      { key: 'v1', labelAr: 'تردد الموجة (f)', labelEn: 'Wave Frequency (f)', unit: 'Hz', unitAr: 'Hz', unitEn: 'Hz', min: 1, max: 20, default: 6, step: 1 },
      { key: 'v2', labelAr: 'سعة الموجة (A)', labelEn: 'Wave Amplitude (A)', unit: 'cm', unitAr: 'cm', unitEn: 'cm', min: 10, max: 80, default: 40, step: 5 }
    ],
    formula: {
      ar: 'معادلة الموجة: v = f × λ · التداخل البنّاء والهدّام',
      en: 'Wave Equation: v = f × λ · Constructive & Destructive Interference',
      expression: 'λ = 340 / f'
    },
    presets: {
      lAr: '🌊 موجة بطيئة', mAr: '🌊 موجة منتظمة', hAr: '⚡ تردد عالٍ جداً',
      lEn: '🌊 Low Freq', mEn: '🌊 Regular Wave', hEn: '⚡ High Freq'
    },
    challenge: {
      qAr: 'ما الذي تحدده سعة الموجة (Amplitude) أساساً؟',
      qEn: 'What does a wave amplitude primarily determine?',
      oAr: ['طاقة الموجة وشدتها', 'سرعة الوسط', 'اتجاه الجاذبية'],
      oEn: ['Wave energy and intensity', 'Medium speed', 'Gravity direction'],
      ans: 0,
      explainAr: 'تتناسب طاقة الموجة طردياً مع مربع سعتها (E ∝ A²).',
      explainEn: 'Wave energy is proportional to the square of its amplitude (E ∝ A²).'
    }
  },

  quantum: {
    engineType: 'physics',
    palette: { c1: '#a855f7', c2: '#3b0764', icon: '☢️' },
    variables: [
      { key: 'v1', labelAr: 'طاقة الفوتون / النشاط (E)', labelEn: 'Photon Energy / Activity (E)', unit: 'eV', unitAr: 'eV', unitEn: 'eV', min: 1, max: 100, default: 40, step: 5 },
      { key: 'v2', labelAr: 'دالة الشغل (φ)', labelEn: 'Work Function (φ)', unit: 'eV', unitAr: 'eV', unitEn: 'eV', min: 2, max: 50, default: 15, step: 1 }
    ],
    formula: {
      ar: 'الفيزياء الكمية والتأثير الكهروضوئي: KE = E - φ',
      en: 'Quantum Physics & Photoelectric Effect: KE = E - φ',
      expression: 'KE = max(0, E - φ)'
    },
    presets: {
      lAr: '⚫ دون العتبة', mAr: '✨ انبعاث كهروضوئي', hAr: '☢️ طاقة حركية عالية',
      lEn: '⚫ Below Threshold', mEn: '✨ Photoemission', hEn: '☢️ High Kinetic Energy'
    },
    challenge: {
      qAr: 'في التأثير الكهروضوئي، متى تتحرر الإلكترونات من سطح الفلز؟',
      qEn: 'In the photoelectric effect, when are electrons emitted from a metal surface?',
      oAr: ['عندما تتجاوز طاقة الفوتون دالة الشغل (E > φ)', 'عند أي تردد مهما كان ضعيفاً', 'في الظلام الدامس'],
      oEn: ['When photon energy exceeds work function (E > φ)', 'At any low frequency', 'In total darkness'],
      ans: 0,
      explainAr: 'يلزم أن تكون طاقة الفوتون أكبر من دالة الشغل φ لتحرير الإلكترون وإعطائه طاقة حركية.',
      explainEn: 'Photon energy must exceed the metal work function φ to eject electrons.'
    }
  },

  forces_motion: {
    engineType: 'physics',
    palette: { c1: '#d97706', c2: '#7f1d1d', icon: '🪢' },
    variables: [
      { key: 'v1', labelAr: 'القوة نحو اليمين (الفريق الأزرق)', labelEn: 'Right Force (Blue Team)', unit: 'N', unitAr: 'N', unitEn: 'N', min: 0, max: 300, default: 150, step: 10 },
      { key: 'v2', labelAr: 'القوة نحو اليسار (الفريق الأحمر)', labelEn: 'Left Force (Red Team)', unit: 'N', unitAr: 'N', unitEn: 'N', min: 0, max: 300, default: 100, step: 10 }
    ],
    formula: {
      ar: 'القوى والحركة (شدّ الحبل): F_net = F_right − F_left · التسارع a = F_net ÷ 50 kg',
      en: 'Forces & Motion (Tug of War): F_net = F_right − F_left · a = F_net / 50 kg',
      expression: 'F_net = F_right - F_left; a = F_net / 50'
    },
    presets: {
      lAr: '⬅️ سحب لليسار', mAr: '⚖️ اتزان القوى (ساكن)', hAr: '➡️ سحب لليمين',
      lEn: '⬅️ Pull Left', mEn: '⚖️ Balance Forces', hEn: '➡️ Pull Right'
    },
    challenge: {
      qAr: 'إذا تساوت قوة الفريق الأزرق مع قوة الفريق الأحمر (F_net = 0)، فما حالة العربة؟',
      qEn: 'If Right Force equals Left Force (F_net = 0), what is the state of the cart?',
      oAr: ['تتسارع لليمين', 'متزنة وساكنة', 'تتسارع لليسار'],
      oEn: ['Accelerating right', 'Balanced & at rest', 'Accelerating left'],
      ans: 1,
      explainAr: 'وفق قانون نيوتن الأول، عندما تكون القوة المحصلة صفراً يبقى الجسم الساكن ساكناً.',
      explainEn: "By Newton's 1st Law, zero net force keeps a resting object balanced at rest."
    }
  },

  force: {
    engineType: 'physics',
    palette: { c1: '#d97706', c2: '#78350f', icon: '🏎️' },
    variables: [
      { key: 'v1', labelAr: 'القوة المؤثرة (F)', labelEn: 'Applied Force (F)', unit: 'N', unitAr: 'N', unitEn: 'N', min: 0, max: 100, default: 30, step: 2 },
      { key: 'v2', labelAr: 'كتلة الجسم (m)', labelEn: 'Object Mass (m)', unit: 'kg', unitAr: 'kg', unitEn: 'kg', min: 2, max: 25, default: 10, step: 1 },
      { key: 'v3', labelAr: 'معامل الاحتكاك (μ)', labelEn: 'Friction (μ)', unit: 'μ', unitAr: 'μ', unitEn: 'μ', min: 0, max: 0.5, default: 0.05, step: 0.05 }
    ],
    formula: {
      ar: 'قانون نيوتن الثاني للحركة: a = F ÷ m (متر/ثانية²)',
      en: "Newton's 2nd Law of Motion: a = F / m (m/s²)",
      expression: 'a = F / m'
    },
    presets: {
      lAr: '🐢 دفع خفيف', mAr: '🚗 تسارع منتظم', hAr: '🏎️ تسارع عالٍ',
      lEn: '🐢 Light Push', mEn: '🚗 Steady Accel', hEn: '🏎️ High Accel'
    },
    challenge: {
      qAr: 'إذا أثّرت قوة 40 N على عربة كتلتها 10 kg، فما تسارعها؟',
      qEn: 'If a 40 N net force pushes a 10 kg cart, what is its acceleration?',
      oAr: ['0.25 m/s²', '4.0 m/s²', '400 m/s²'],
      oEn: ['0.25 m/s²', '4.0 m/s²', '400 m/s²'],
      ans: 1,
      explainAr: 'وفق قانون نيوتن الثاني a = F ÷ m = 40 ÷ 10 = 4.0 m/s².',
      explainEn: "By Newton's 2nd Law, a = F / m = 40 / 10 = 4.0 m/s²."
    }
  },

  photo: {
    engineType: 'growth',
    palette: { c1: '#16a34a', c2: '#064e3b', icon: '🌿' },
    variables: [
      { key: 'v1', labelAr: 'شدة الإضاءة', labelEn: 'Light Intensity', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 60, step: 5 },
      { key: 'v2', labelAr: 'تركيز ثاني أكسيد الكربون (CO₂)', labelEn: 'CO₂ Concentration', unit: 'ppm', unitAr: 'ppm', unitEn: 'ppm', min: 100, max: 1000, default: 400, step: 50 },
      { key: 'v3', labelAr: 'درجة الحرارة', labelEn: 'Temp', unit: '°C', unitAr: '°C', unitEn: '°C', min: 5, max: 50, default: 28, step: 1 }
    ],
    formula: {
      ar: 'البناء الضوئي: 6CO₂ + 6H₂O + ضوء → C₆H₁₂O₆ + 6O₂',
      en: 'Photosynthesis: 6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂',
      expression: 'Rate = 100 × (L/(L+35)) × (CO2/(CO2+250))'
    },
    presets: {
      lAr: '🌑 إضاءة خافتة', mAr: '☀️ إضاءة مثالية', hAr: '🌿 أقصى إنتاج O₂',
      lEn: '🌑 Dim Light', mEn: '☀️ Optimal Light', hEn: '🌿 Peak O₂'
    },
    challenge: {
      qAr: 'ما الغاز الذي ينتج على شكل فقاعات أثناء عملية البناء الضوئي؟',
      qEn: 'Which gas is released as bubbles during photosynthesis?',
      oAr: ['ثاني أكسيد الكربون', 'الأكسجين (O₂)', 'النيتروجين'],
      oEn: ['Carbon Dioxide', 'Oxygen (O₂)', 'Nitrogen'],
      ans: 1,
      explainAr: 'يمتص النبات CO₂ والماء ويطلق غاز الأكسجين O₂ كمنتج حيوي للبناء الضوئي.',
      explainEn: 'Plants absorb CO₂ and water and release oxygen gas (O₂) during photosynthesis.'
    }
  },

  pcr: {
    engineType: 'classification',
    palette: { c1: '#10b981', c2: '#064e3b', icon: '🧬' },
    variables: [
      { key: 'v1', labelAr: 'عدد دورات التضخيم (n)', labelEn: 'PCR Cycles (n)', unit: 'cycles', unitAr: 'دورة', unitEn: 'cycles', min: 1, max: 35, default: 15, step: 1 },
      { key: 'v2', labelAr: 'درجة حرارة التفاعل (°C)', labelEn: 'Thermal Cycle Temp (°C)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 50, max: 98, default: 72, step: 2 }
    ],
    formula: {
      ar: 'تفاعل البوليميراز المتسلسل (PCR): عدد نسخ DNA = 2^n',
      en: 'Polymerase Chain Reaction (PCR): DNA Copies = 2^n',
      expression: 'Copies = 2^n'
    },
    presets: {
      lAr: '🧬 بداية التضخيم (5)', mAr: '🧬 تضخيم متوسط (15)', hAr: '🧬 +مليون نسخة (25)',
      lEn: '🧬 5 Cycles', mEn: '🧬 15 Cycles', hEn: '🧬 25 Cycles'
    },
    challenge: {
      qAr: 'كم نسخة من الحمض النووي تنتج نظرياً من جزيء واحد بعد 10 دورات PCR؟',
      qEn: 'How many DNA copies theoretically result from 1 template molecule after 10 PCR cycles?',
      oAr: ['20 نسخة', '100 نسخة', '1,024 نسخة (2¹⁰)'],
      oEn: ['20 copies', '100 copies', '1,024 copies (2¹⁰)'],
      ans: 2,
      explainAr: 'يتضاعف عدد النسخ أُسياً في كل دورة وفق القاعدة 2ⁿ، لذا 2¹⁰ = 1,024 نسخة.',
      explainEn: 'DNA amplifies exponentially each cycle (2ⁿ), so 2¹⁰ = 1,024 copies.'
    }
  },

  gel: {
    engineType: 'classification',
    palette: { c1: '#14b8a6', c2: '#134e4a', icon: '🧬' },
    variables: [
      { key: 'v1', labelAr: 'الجهد الكهربائي (V)', labelEn: 'Voltage (V)', unit: 'V', unitAr: 'V', unitEn: 'V', min: 40, max: 150, default: 100, step: 10 },
      { key: 'v2', labelAr: 'تركيز هلام الأغاروز (%)', labelEn: 'Agarose Gel Conc. (%)', unit: '%', unitAr: '%', unitEn: '%', min: 0.5, max: 2.5, default: 1.0, step: 0.25 }
    ],
    formula: {
      ar: 'الفصل الكهربائي للهلام: تهاجر القطع الأصغر بسرعة أكبر نحو القطب الموجب',
      en: 'Gel Electrophoresis: Smaller fragments migrate faster toward the positive anode',
      expression: 'Distance = (V / 10) / gel%'
    },
    presets: {
      lAr: '🧬 هجرة بطيئة', mAr: '🧬 فصل قياسي (100V)', hAr: '⚡ فصل سريع وواضح',
      lEn: '🧬 Slow Run', mEn: '🧬 Standard (100V)', hEn: '⚡ Clear Fast Banding'
    },
    challenge: {
      qAr: 'في الفصل الكهربائي للهلام، نحو أي قطب تهاجر قطع الحمض النووي (DNA)؟',
      qEn: 'In gel electrophoresis, toward which electrode do DNA fragments migrate?',
      oAr: ['نحو القطب الموجب لأن شحنة DNA سالبة', 'نحو القطب السالب', 'تبقى في مكانها'],
      oEn: ['Toward the positive anode (DNA is negatively charged)', 'Toward the negative cathode', 'They do not move'],
      ans: 0,
      explainAr: 'مجموعات الفوسفات تعطي DNA شحنة سالبة فتنجذب نحو القطب الموجب.',
      explainEn: 'Phosphate groups give DNA a negative charge, pulling fragments toward the anode.'
    }
  },

  genetics: {
    engineType: 'classification',
    palette: { c1: '#22c55e', c2: '#14532d', icon: '🧬' },
    variables: [
      { key: 'v1', labelAr: 'تكرار الأليل السائد (p)', labelEn: 'Dominant Allele Freq (p)', unit: 'p', unitAr: 'p', unitEn: 'p', min: 0.1, max: 0.9, default: 0.5, step: 0.05 },
      { key: 'v2', labelAr: 'عدد الأجيال', labelEn: 'Generations', unit: 'gen', unitAr: 'جيل', unitEn: 'gen', min: 1, max: 20, default: 5, step: 1 }
    ],
    formula: {
      ar: 'الوراثة المندلية وتوازن هاردي-واينبرغ: p² + 2pq + q² = 1',
      en: 'Mendelian Genetics & Hardy-Weinberg: p² + 2pq + q² = 1',
      expression: 'Dominant% = (p^2 + 2p(1-p)) × 100'
    },
    presets: {
      lAr: '🧬 أليل سائد نادر', mAr: '🧬 توازن (p=0.5)', hAr: '🧬 سيادة عالية (p=0.8)',
      lEn: '🧬 Rare Dominant', mEn: '🧬 Balanced (p=0.5)', hEn: '🧬 High Dominant'
    },
    challenge: {
      qAr: 'إذا كان تكرار الأليل السائد p = 0.5، ما النسبة المتوقعة للطراز الظاهري السائد (p² + 2pq)؟',
      qEn: 'If dominant allele frequency p = 0.5, what percentage shows the dominant phenotype (p² + 2pq)?',
      oAr: ['25%', '50%', '75%'],
      oEn: ['25%', '50%', '75%'],
      ans: 2,
      explainAr: 'عند p = 0.5 يكون p² + 2pq = 0.25 + 0.50 = 0.75 أي 75% (نسبة 3:1 المندلية).',
      explainEn: 'At p = 0.5, p² + 2pq = 0.25 + 0.50 = 75% (the classic 3:1 Mendelian ratio).'
    }
  },

  osmosis: {
    engineType: 'growth',
    palette: { c1: '#0ea5e9', c2: '#0c4a6e', icon: '💧' },
    variables: [
      { key: 'v1', labelAr: 'تركيز المحلول الخارجي', labelEn: 'External Solute Conc.', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 20, default: 5, step: 1 },
      { key: 'v2', labelAr: 'نفاذية الغشاء الخلوي', labelEn: 'Membrane Permeability', unit: '%', unitAr: '%', unitEn: '%', min: 10, max: 100, default: 70, step: 5 }
    ],
    formula: {
      ar: 'الأسموزية والنقل عبر الغشاء: انتقال الماء من التركيز الأقل للأعلى للمذاب',
      en: 'Osmosis & Membrane Transport: Water moves across a semipermeable membrane',
      expression: 'State(soluteConc%, 5% isotonic)'
    },
    presets: {
      lAr: '💧 محلول مخفف (انتفاخ)', mAr: '⚖️ متعادل التركيز (5%)', hAr: '🧂 محلول مركز (انكماش)',
      lEn: '💧 Hypotonic', mEn: '⚖️ Isotonic (5%)', hEn: '🧂 Hypertonic'
    },
    challenge: {
      qAr: 'ماذا يحدث لخلية حية عند وضعها في محلول عالي التركيز (Hypertonic)؟',
      qEn: 'What happens to a living cell placed in a hypertonic (high-solute) solution?',
      oAr: ['يخرج الماء منها فتنكمش', 'يمتلئ حجمها وتنفجر', 'تتضاعف نواتها'],
      oEn: ['Water exits and the cell shrinks', 'It swells and bursts', 'Its nucleus doubles'],
      ans: 0,
      explainAr: 'ينتقل الماء بالأسموزية من داخل الخلية إلى الوسط الأكثر تركيزاً بالمذاب فتنكمش.',
      explainEn: 'Water moves out by osmosis toward the higher solute concentration, shrinking the cell.'
    }
  },

  enzyme: {
    engineType: 'growth',
    palette: { c1: '#10b981', c2: '#065f46', icon: '⚙️' },
    variables: [
      { key: 'v1', labelAr: 'درجة الحرارة (°C)', labelEn: 'Temperature (°C)', unit: '°C', unitAr: '°C', unitEn: '°C', min: 5, max: 65, default: 37, step: 1 },
      { key: 'v2', labelAr: 'تركيز المادة المتفاعلة [S]', labelEn: 'Substrate Conc. [S]', unit: 'mM', unitAr: 'mM', unitEn: 'mM', min: 5, max: 100, default: 40, step: 5 },
      { key: 'v3', labelAr: 'الرقم الهيدروجيني (pH)', labelEn: 'pH Level', unit: 'pH', unitAr: 'pH', unitEn: 'pH', min: 3, max: 11, default: 7, step: 0.5 }
    ],
    formula: {
      ar: 'حركية الإنزيمات (ميكائيليس-مينتن): الذروة عند 37°C ويتلف فوق 50°C',
      en: 'Enzyme Kinetics (Michaelis-Menten): Peak at 37°C, denatures above 50°C',
      expression: 'Activity = exp(-(T-37)^2/140) × ([S]/([S]+25))'
    },
    presets: {
      lAr: '❄️ برودة (بطيء)', mAr: '⚙️ نشاط مثالي (37°C)', hAr: '🔥 حرارة مفرطة (تلف)',
      lEn: '❄️ Cold Slow', mEn: '⚙️ Optimal (37°C)', hEn: '🔥 Denatured (>50°C)'
    },
    challenge: {
      qAr: 'لماذا ينخفض نشاط الإنزيم فجأة عند درجات حرارة أعلى من 50°C؟',
      qEn: 'Why does enzyme activity sharply drop above 50°C?',
      oAr: ['يتجمد الإنزيم', 'يتغير الشكل ثلاثي الأبعاد للموقع النشط (تمسخ البروتين)', 'تختفي المادة المتفاعلة'],
      oEn: ['The enzyme freezes', 'The active site loses its 3D shape (denaturation)', 'Substrate vanishes'],
      ans: 1,
      explainAr: 'الحرارة العالية تكسر الروابط الضعيفة في الإنزيم فيتلف موقعه النشط.',
      explainEn: 'Excess heat breaks weak bonds, denaturing the enzyme active site.'
    }
  },

  neuron: {
    engineType: 'growth',
    palette: { c1: '#eab308', c2: '#422006', icon: '🧠' },
    variables: [
      { key: 'v1', labelAr: 'الزمن بعد التنبيه (t)', labelEn: 'Time Post-Stimulus (t)', unit: 'ms', unitAr: 'ms', unitEn: 'ms', min: 0, max: 10, default: 2.4, step: 0.2 },
      { key: 'v2', labelAr: 'شدة المنبّه العصبي', labelEn: 'Stimulus Strength', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 75, step: 5 }
    ],
    formula: {
      ar: 'جهد الفعل العصبي: الراحة -70 mV · العتبة ≥ 50% (-55 mV) · الذروة +40 mV',
      en: 'Action Potential: Resting -70 mV · Threshold ≥ 50% (-55 mV) · Peak +40 mV',
      expression: 'Vm(t, stimulus%)'
    },
    presets: {
      lAr: '😴 جهد الراحة (0.5ms)', mAr: '⚡ ذروة الإطلاق (2.4ms)', hAr: '📉 فرط الاستقطاب (4.6ms)',
      lEn: '😴 Resting (0.5ms)', mEn: '⚡ Action Peak (2.4ms)', hEn: '📉 Hyperpolarization (4.6ms)'
    },
    challenge: {
      qAr: 'ما قيمة جهد العتبة التقريبية التي يطلق عندها العصبون جهد الفعل؟',
      qEn: 'What is the approximate threshold membrane potential that triggers an action potential?',
      oAr: ['-55 mV', '-120 mV', '+200 mV'],
      oEn: ['-55 mV', '-120 mV', '+200 mV'],
      ans: 0,
      explainAr: 'عند بلوغ -55 mV تفتح قنوات الصوديوم المبوبة بالجهد فينطلق جهد الفعل.',
      explainEn: 'Reaching -55 mV opens voltage-gated Na⁺ channels, firing an action potential.'
    }
  },

  physiology: {
    engineType: 'growth',
    palette: { c1: '#ef4444', c2: '#7f1d1d', icon: '🫀' },
    variables: [
      { key: 'v1', labelAr: 'شدة الجهد البدني', labelEn: 'Exercise Intensity', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 40, step: 5 },
      { key: 'v2', labelAr: 'مستوى الأكسجين (O₂)', labelEn: 'Oxygen Level (O₂)', unit: '%', unitAr: '%', unitEn: '%', min: 70, max: 100, default: 98, step: 1 }
    ],
    formula: {
      ar: 'فسيولوجيا الأعضاء: معدل نبض القلب bpm = 65 + 1.15 × شدة التمرين',
      en: 'Human Physiology: Heart Rate bpm = 65 + 1.15 × Exercise Intensity',
      expression: 'bpm = 65 + 1.15 × exercise%'
    },
    presets: {
      lAr: '🧘 راحة (70 bpm)', mAr: '🏃 نشاط متوسط', hAr: '🔥 جهد قلبي عالٍ',
      lEn: '🧘 Rest', mEn: '🏃 Moderate Activity', hEn: '🔥 High Cardio Load'
    },
    challenge: {
      qAr: 'لماذا يزداد معدل نبض القلب والتنفس أثناء التمرين الرياضي؟',
      qEn: 'Why do heart rate and breathing rate increase during exercise?',
      oAr: ['لتقليل الأكسجين', 'لإيصال المزيد من الأكسجين والغذاء للعضلات للتنفس الخلوي', 'لخفض درجة حرارة الدم'],
      oEn: ['To reduce oxygen', 'To deliver more oxygen and nutrients for cellular respiration', 'To cool blood'],
      ans: 1,
      explainAr: 'تحتاج العضلات النشطة إلى طاقة ATP أكبر مما يتطلب ضخاً أسرع للدم الغني بالأكسجين.',
      explainEn: 'Active muscles require more ATP, demanding faster delivery of oxygenated blood.'
    }
  },

  micro: {
    engineType: 'growth',
    palette: { c1: '#84cc16', c2: '#365314', icon: '🧫' },
    variables: [
      { key: 'v1', labelAr: 'تركيز المضاد / المعالجة', labelEn: 'Antibiotic / Treatment Conc.', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 25, step: 5 },
      { key: 'v2', labelAr: 'كثافة الوسط المغذي', labelEn: 'Nutrient Agar Density', unit: '%', unitAr: '%', unitEn: '%', min: 20, max: 100, default: 80, step: 5 }
    ],
    formula: {
      ar: 'الأحياء الدقيقة: التثبيط الأسي لنمو المستعمرات مع زيادة تركيز المضاد الحيوي',
      en: 'Microbiology: Exponential Colony Inhibition vs. Antibiotic Concentration',
      expression: 'Growth% = nutrient% × exp(-0.028 × C)'
    },
    presets: {
      lAr: '🧫 بدون مضاد (0%)', mAr: '🔬 تركيز متوسط (35%)', hAr: '💊 تثبيط قوي (85%)',
      lEn: '🧫 Control (0%)', mEn: '🔬 Moderate (35%)', hEn: '💊 Strong Inhibition (85%)'
    },
    challenge: {
      qAr: 'ما دلالة اتساع هالة التثبيط (منطقة خالية من البكتيريا) حول قرص المضاد الحيوي؟',
      qEn: 'What does a larger clear zone of inhibition around an antibiotic disc indicate?',
      oAr: ['البكتيريا مقاومة للمضاد', 'البكتيريا حساسة والمضاد فعّال ضدها', 'الوسط الغذائي فاسد'],
      oEn: ['Bacteria are resistant', 'Bacteria are sensitive and the antibiotic is effective', 'Agar is expired'],
      ans: 1,
      explainAr: 'كلما كبرت هالة التثبيط دلّ ذلك على كفاءة أعلى للمضاد في إيقاف نمو البكتيريا.',
      explainEn: 'A wider clear zone indicates stronger bacterial susceptibility to the antibiotic.'
    }
  },

  mitosis: {
    engineType: 'growth',
    palette: { c1: '#16a34a', c2: '#065f46', icon: '🔬' },
    variables: [
      { key: 'v1', labelAr: 'زمن الدورة الخلوية (t)', labelEn: 'Cell Cycle Time (t)', unit: 'h', unitAr: 'ساعة', unitEn: 'h', min: 0, max: 24, default: 12, step: 1 },
      { key: 'v2', labelAr: 'توفّر المغذيات الخلوية', labelEn: 'Cellular Nutrients', unit: '%', unitAr: '%', unitEn: '%', min: 20, max: 100, default: 80, step: 5 }
    ],
    formula: {
      ar: 'النمو اللوجستي للانقسام المتساوي: مؤشر الانقسام الخلوي بدلالة الزمن والمغذيات',
      en: 'Mitotic Proliferation: Logistic Cell Count Growth vs. Cycle Time & Nutrients',
      expression: 'Cells = 1 + (nutrients/10) / (1 + exp(-0.35×(t-12)))'
    },
    presets: {
      lAr: '🌱 الطور البيني (3h)', mAr: '🔬 الانقسام النشط (12h)', hAr: '🧬 اكتمال التضاعف (22h)',
      lEn: '🌱 Interphase (3h)', mEn: '🔬 Active Mitosis (12h)', hEn: '🧬 Full Proliferation (22h)'
    },
    challenge: {
      qAr: 'ما ناتج الانقسام المتساوي (Mitosis) لخلية جسدية واحدة؟',
      qEn: 'What is the result of mitosis in a single somatic cell?',
      oAr: ['خليتان متطابقتان وراثياً بنفس عدد الكروموسومات', 'أربع خلايا بنصف الكروموسومات', 'خلية واحدة دون نواة'],
      oEn: ['Two genetically identical diploid cells', 'Four haploid gametes', 'One enucleated cell'],
      ans: 0,
      explainAr: 'الانقسام المتساوي ينتج خليتين متماثلتين وراثياً للنمو وتجديد الأنسجة.',
      explainEn: 'Mitosis produces two genetically identical daughter cells for growth and repair.'
    }
  },

  plates: {
    engineType: 'earth',
    palette: { c1: '#ea580c', c2: '#431407', icon: '🌋' },
    variables: [
      { key: 'v1', labelAr: 'الإجهاد التكتوني', labelEn: 'Tectonic Stress', unit: 'MPa', unitAr: 'MPa', unitEn: 'MPa', min: 10, max: 100, default: 50, step: 5 },
      { key: 'v2', labelAr: 'عمق البؤرة الزلزالية', labelEn: 'Focal Depth', unit: 'km', unitAr: 'km', unitEn: 'km', min: 5, max: 100, default: 20, step: 5 },
      { key: 'v3', labelAr: 'سرعة الصفيحة', labelEn: 'Plate Velocity', unit: 'cm/yr', unitAr: 'cm/yr', unitEn: 'cm/yr', min: 1, max: 15, default: 5, step: 1 }
    ],
    formula: {
      ar: 'حركة الصفائح التكتونية وتحرر الموجات الزلزالية P و S: Mw = 2.2 + σ/17 - d/90',
      en: 'Plate Tectonics & Seismic Wave Release: Mw = 2.2 + σ/17 - d/90',
      expression: 'Mw = clamp(1.5, 9.0, 2.2 + stress/17 - depth/90)'
    },
    presets: {
      lAr: '🌍 اهتزاز خفيف', mAr: '🌋 هزة متوسطة', hAr: '⚠️ زلزال قوي',
      lEn: '🌍 Minor', mEn: '🌋 Moderate', hEn: '⚠️ Strong Quake'
    },
    challenge: {
      qAr: 'كلما زاد عمق البؤرة الزلزالية تحت سطح الأرض، ماذا يحدث للتأثير السطحي غالباً؟',
      qEn: 'As seismic focal depth increases beneath the surface, surface intensity generally:',
      oAr: ['يقل التأثير السطحي', 'يزداد للضعف', 'لا يتغير'],
      oEn: ['Decreases', 'Doubles', 'Stays unchanged'],
      ans: 0,
      explainAr: 'تتبدد طاقة الموجات الزلزالية عبر الصخور كلما قطعت مسافة أعمق نحو السطح.',
      explainEn: 'Seismic waves attenuate over longer rock paths, lowering surface shaking.'
    }
  },

  glacier: {
    engineType: 'earth',
    palette: { c1: '#38bdf8', c2: '#0c4a6e', icon: '🏔️' },
    variables: [
      { key: 'v1', labelAr: 'متوسط درجة الحرارة (°C)', labelEn: 'Avg Temperature (°C)', unit: '°C', unitAr: '°C', unitEn: '°C', min: -10, max: 10, default: -2, step: 0.5 },
      { key: 'v2', labelAr: 'معدل هطول الثلوج', labelEn: 'Snowfall Rate', unit: 'm/yr', unitAr: 'm/yr', unitEn: 'm/yr', min: 0.5, max: 5.0, default: 2.0, step: 0.25 }
    ],
    formula: {
      ar: 'ديناميكيات الأنهار الجليدية: توازن الكتلة = الهطول - الذوبان الحراري',
      en: 'Glacier Mass Balance: Net Balance = Snowfall - Thermal Melt',
      expression: 'Balance = snowfall - 0.2×(T + 10)'
    },
    presets: {
      lAr: '❄️ تقدم جليدي', mAr: '🏔️ توازن موسمي', hAr: '💧 تراجع وذوبان سريع',
      lEn: '❄️ Advancing Glacier', mEn: '🏔️ Balanced', hEn: '💧 Rapid Retreat'
    },
    challenge: {
      qAr: 'متى يتقدم النهر الجليدي ويزداد حجمه؟',
      qEn: 'Under what condition does a glacier advance and grow?',
      oAr: ['عندما يتجاوز تراكم الثلوج معدل الذوبان', 'عندما ترتفع الحرارة فوق 10°C', 'عند انعدام الهطول'],
      oEn: ['When snow accumulation exceeds melting', 'When temperature rises above 10°C', 'With zero snowfall'],
      ans: 0,
      explainAr: 'الميزان الكتلي الموجب (تراكم > ذوبان) يؤدي إلى نمو وتقدم النهر الجليدي.',
      explainEn: 'A positive mass balance (accumulation > ablation) drives glacier advance.'
    }
  },

  dating: {
    engineType: 'earth',
    palette: { c1: '#a855f7', c2: '#3b0764', icon: '⏳' },
    variables: [
      { key: 'v1', labelAr: 'نسبة النظير المشع المتبقي', labelEn: 'Remaining Isotope (%)', unit: '%', unitAr: '%', unitEn: '%', min: 5, max: 100, default: 50, step: 5 },
      { key: 'v2', labelAr: 'عمر النصف (آلاف السنين)', labelEn: 'Half-Life (kyr)', unit: 'kyr', unitAr: 'kyr', unitEn: 'kyr', min: 1, max: 100, default: 5.7, step: 0.5 }
    ],
    formula: {
      ar: 'التأريخ الإشعاعي للكربون-14 والصخور: t = T½ · log₂(100 / N%)',
      en: 'Radiometric Dating: t = T½ · log₂(100 / N%)',
      expression: 't = halfLife × log2(100 / remaining%)'
    },
    presets: {
      lAr: '⏳ عينة قديمة (12.5%)', mAr: '⏳ عمر نصف واحد (50%)', hAr: '⏳ عينة حديثة (90%)',
      lEn: '⏳ Ancient (12.5%)', mEn: '⏳ 1 Half-Life (50%)', hEn: '⏳ Recent (90%)'
    },
    challenge: {
      qAr: 'إذا تبقى 25% فقط من الكربون-14 في أحفورة، كم عمر نصف مرّ عليها؟',
      qEn: 'If only 25% of original Carbon-14 remains in a fossil, how many half-lives have passed?',
      oAr: ['عمر نصف واحد', 'عمران نصف (2)', 'أربعة أعمار نصف'],
      oEn: ['1 half-life', '2 half-lives', '4 half-lives'],
      ans: 1,
      explainAr: 'ينخفض النظير من 100% إلى 50% بعد عمر نصف، ثم إلى 25% بعد عمرَي نصف.',
      explainEn: '100% → 50% (1st half-life) → 25% (2nd half-life).'
    }
  },

  climate: {
    engineType: 'earth',
    palette: { c1: '#f97316', c2: '#7c2d12', icon: '🌡️' },
    variables: [
      { key: 'v1', labelAr: 'تركيز غازات الدفيئة (CO₂)', labelEn: 'Greenhouse CO₂ (ppm)', unit: 'ppm', unitAr: 'ppm', unitEn: 'ppm', min: 280, max: 800, default: 420, step: 20 },
      { key: 'v2', labelAr: 'نسبة الغطاء النباتي / الجليدي', labelEn: 'Albedo / Vegetation (%)', unit: '%', unitAr: '%', unitEn: '%', min: 10, max: 90, default: 50, step: 5 }
    ],
    formula: {
      ar: 'الاحتباس الحراري وتوازن الطاقة الإشعاعية: ارتفاع CO₂ يرفع حرارة السطح',
      en: 'Greenhouse Effect & Radiative Balance: Higher CO₂ raises surface temperature',
      expression: 'T = 14 + (CO2 - 280)/120 - 0.04×(albedo - 50)'
    },
    presets: {
      lAr: '🌱 ما قبل الصناعة (280ppm)', mAr: '🌍 الوضع الحالي (420ppm)', hAr: '🌡️ انبعاثات مرتفعة',
      lEn: '🌱 Pre-Industrial', mEn: '🌍 Current (420ppm)', hEn: '🌡️ High Emissions'
    },
    challenge: {
      qAr: 'كيف تسهم غازات الدفيئة مثل CO₂ في رفع درجة حرارة الأرض؟',
      qEn: 'How do greenhouse gases like CO₂ warm Earth surface?',
      oAr: ['تمتص الأشعة تحت الحمراء المنبعثة من الأرض وتعيد إشعاعها', 'توقف ضوء الشمس تماماً', 'تبرّد المحيطات'],
      oEn: ['Trap and re-radiate outgoing infrared heat', 'Block all sunlight', 'Freeze the oceans'],
      ans: 0,
      explainAr: 'تسمح غازات الدفيئة بمرور ضوء الشمس وتحبس جزءاً من الحرارة تحت الحمراء المرتدة.',
      explainEn: 'Greenhouse gases transmit sunlight while absorbing and re-emitting infrared heat.'
    }
  },

  renewable: {
    engineType: 'earth',
    palette: { c1: '#eab308', c2: '#713f12', icon: '☀️' },
    variables: [
      { key: 'v1', labelAr: 'شدة الإشعاع الشمسي / الرياح', labelEn: 'Solar / Wind Intensity', unit: '%', unitAr: '%', unitEn: '%', min: 10, max: 100, default: 70, step: 5 },
      { key: 'v2', labelAr: 'كفاءة اللوح / التوربين', labelEn: 'Panel / Turbine Efficiency', unit: '%', unitAr: '%', unitEn: '%', min: 15, max: 55, default: 35, step: 5 }
    ],
    formula: {
      ar: 'توليد الطاقة المتجددة النظيفة: القدرة الناتجة (kW) = الشدة × الكفاءة × 0.08',
      en: 'Clean Renewable Energy: Electrical Output (kW) = Intensity × Efficiency × 0.08',
      expression: 'P_kW = intensity × efficiency × 0.08'
    },
    presets: {
      lAr: '☁️ غائم / رياح خفيفة', mAr: '☀️ توليد مستقر', hAr: '⚡ ذروة الطاقة النظيفة',
      lEn: '☁️ Low Output', mEn: '☀️ Steady Output', hEn: '⚡ Peak Clean Power'
    },
    challenge: {
      qAr: 'ما الميزة البيئية الرئيسية للطاقة الشمسية وطاقة الرياح مقارنة بالوقود الأحفوري؟',
      qEn: 'What is the primary environmental advantage of solar and wind energy over fossil fuels?',
      oAr: ['تنتج انبعاثات كربونية شبه معدومة أثناء التشغيل', 'تحتاج للفحم الحجري', 'غير متجددة'],
      oEn: ['Near-zero carbon emissions during operation', 'Require coal', 'Non-renewable'],
      ans: 0,
      explainAr: 'الطاقة المتجددة تولّد الكهرباء دون حرق الوقود الأحفوري فتحدّ من التغير المناخي.',
      explainEn: 'Renewables generate electricity without burning fossil fuels, curbing climate change.'
    }
  },

  eco: {
    engineType: 'earth',
    palette: { c1: '#16a34a', c2: '#064e3b', icon: '🌍' },
    variables: [
      { key: 'v1', labelAr: 'نسبة المغذيات / الملوثات', labelEn: 'Nutrients / Pollutants', unit: '%', unitAr: '%', unitEn: '%', min: 0, max: 100, default: 40, step: 5 },
      { key: 'v2', labelAr: 'كفاءة المعالجة الحيوية', labelEn: 'Bio-Treatment Efficiency', unit: '%', unitAr: '%', unitEn: '%', min: 10, max: 100, default: 65, step: 5 }
    ],
    formula: {
      ar: 'الدورات الجيوكيميائية وتوازن النظام البيئي: المؤشر = 50 + 0.5 × (المعالجة - التلوث)',
      en: 'Biogeochemical Cycles & Ecosystem Balance Index = 50 + 0.5 × (Treatment - Load)',
      expression: 'EcoIndex = 50 + 0.5 × (treatment - pollutants)'
    },
    presets: {
      lAr: '🌿 بيئة نظيفة', mAr: '🌍 نظام متوازن', hAr: '⚠️ إجهاد وتخثث مائي',
      lEn: '🌿 Clean Habitat', mEn: '🌍 Balanced System', hEn: '⚠️ Eutrophication Stress'
    },
    challenge: {
      qAr: 'ما الخطر الرئيسي لظاهرة التخثث (زيادة الأسمدة في البحيرات) على الأسماك؟',
      qEn: 'What is the main threat of eutrophication (excess fertilizers in lakes) to fish?',
      oAr: ['استنزاف الأكسجين المذاب بسبب تكاثر الطحالب وتحللها', 'زيادة ملوحة البحر', 'تجمد البحيرة صيفاً'],
      oEn: ['Depletion of dissolved oxygen as algal blooms decay', 'Higher ocean salinity', 'Summer freezing'],
      ans: 0,
      explainAr: 'تكاثر الطحالب ثم تحللها يستهلك الأكسجين المذاب في الماء مما يهدد الكائنات المائية.',
      explainEn: 'Algal blooms decompose and consume dissolved oxygen, creating hypoxic dead zones.'
    }
  },

  orbit: {
    engineType: 'earth',
    palette: { c1: '#4f46e5', c2: '#1e1b4b', icon: '🪐' },
    variables: [
      { key: 'v1', labelAr: 'كتلة النجم المركزي', labelEn: 'Central Star Mass', unit: 'M☉', unitAr: 'M☉', unitEn: 'M☉', min: 0.5, max: 4.0, default: 1.0, step: 0.1 },
      { key: 'v2', labelAr: 'نصف قطر المدار', labelEn: 'Orbital Radius', unit: 'AU', unitAr: 'AU', unitEn: 'AU', min: 0.5, max: 5.0, default: 1.0, step: 0.1 }
    ],
    formula: {
      ar: 'قوانين كبلر والجاذبية: v = 29.78 × √(M/r) km/s · الزمن الدوري T = √(r³/M) سنة',
      en: "Kepler's Laws & Gravity: v = 29.78 × √(M/r) km/s · Period T = √(r³/M) yrs",
      expression: 'v = 29.78 × sqrt(M / r); T = sqrt(r^3 / M)'
    },
    presets: {
      lAr: '🪐 نجم خفيف (بطيء)', mAr: '🌍 مدار الأرض (1 M☉)', hAr: '🚀 نجم ضخم (سريع)',
      lEn: '🪐 Low-Mass Star', mEn: '🌍 Earth Orbit (1 M☉)', hEn: '🚀 Massive Star'
    },
    challenge: {
      qAr: 'حسب قوانين كبلر ونيوتن، كيف تتغير السرعة المدارية للكوكب عندما يقترب من النجم؟',
      qEn: "By Kepler's and Newton's laws, how does a planet's orbital speed change closer to its star?",
      oAr: ['تزداد سرعته المدارية', 'تنخفض سرعته للصفر', 'تبقى متساوية لكل الكواكب'],
      oEn: ['Orbital speed increases', 'Speed drops to zero', 'Identical for all planets'],
      ans: 0,
      explainAr: 'قوة الجاذبية أقوى بالقرب من النجم، لذلك يتحرك الكوكب بسرعة مدارية أعلى.',
      explainEn: 'Stronger gravity at smaller orbital radius requires a higher orbital velocity.'
    }
  }
};
