/**
 * Audited SenseLab 143-Experiment Curriculum Dataset (Grades 1–12: Jordanian National + Cambridge).
 * - Preserves the 4 Flagship Sensory Showcase Labs (Titration, Ohm's Law, Photosynthesis, Tectonic Plates)
 *   as the lead experiment in each of the 4 scientific departments.
 * - Zero duplicate or redundant entries; concise main experiment titles across Chemistry, Physics, Biology, Earth Science.
 * - Guarantees every experiment provides:
 *   1) engineType ('growth' | 'chemistry' | 'circuit' | 'physics' | 'classification' | 'earth')
 *   2) interactive variables ([{ key, labelAr, labelEn, min, max, step, default, unit, unitAr, unitEn }, ...])
 *   3) live formula logic ({ ar, en, expression, evaluate(v1, v2, lang, v3) })
 *   4) challenge question (سؤال التحدي: { titleAr, titleEn, qAr, qEn, oAr, oEn, ans, explainAr, explainEn })
 *   5) grade (1–12) & curriculum ('both' | 'jo' | 'cambridge') metadata
 */

import { ENGINE_TYPES, ENGINE_SPECS } from './engineSpecs.js';
import { evaluateExperiment } from '../engine/formulas.js';

export { ENGINE_TYPES, ENGINE_SPECS };

export const RAW_EXPERIMENTS = [
  /* ============================================================================
   * 1. CHEMISTRY — الكيمياء (36 تجربة) · Flagship #1: Acid-Base Titration
   * ============================================================================ */
  { id: 'exp_1',  num: 1,  dept: 'chemistry', grade: 12, curriculum: 'both',      flagship: true, topic: 'التحليل الحجمي والمعايرة', topicEn: 'Volumetric Analysis & Titration', ar: 'المعايرة الحمضية والقاعدية', en: 'Acid-Base Titration', engine: 'titration', engineType: 'chemistry', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🧪' },
  { id: 'exp_2',  num: 2,  dept: 'chemistry', grade: 1,  curriculum: 'both',      topic: 'المادة وخصائصها', topicEn: 'Properties of Matter', ar: 'خصائص المواد', en: 'Properties of Materials', engine: 'states', engineType: 'classification', c1: '#38bdf8', c2: '#0c4a6e', icon: '🧊' },
  { id: 'exp_3',  num: 3,  dept: 'chemistry', grade: 1,  curriculum: 'both',      topic: 'المادة وخصائصها', topicEn: 'Properties of Matter', ar: 'امتصاص الماء ومقاومته', en: 'Water Absorption & Resistance', engine: 'solubility', engineType: 'classification', c1: '#0284c7', c2: '#1e3a8a', icon: '💧' },
  { id: 'exp_4',  num: 4,  dept: 'chemistry', grade: 2,  curriculum: 'both',      topic: 'حالات المادة', topicEn: 'States of Matter', ar: 'حالات المادة وتحولاتها', en: 'States of Matter & Phase Changes', engine: 'states', engineType: 'chemistry', c1: '#f97316', c2: '#7c2d12', icon: '🧊' },
  { id: 'exp_5',  num: 5,  dept: 'chemistry', grade: 2,  curriculum: 'both',      topic: 'المحاليل', topicEn: 'Solutions', ar: 'الذوبان والمحاليل', en: 'Dissolving & Solutions', engine: 'solubility', engineType: 'chemistry', c1: '#0284c7', c2: '#1e3a8a', icon: '🧂' },
  { id: 'exp_6',  num: 6,  dept: 'chemistry', grade: 2,  curriculum: 'cambridge', topic: 'المادة وخصائصها', topicEn: 'Properties of Matter', ar: 'تشكيل المواد الصلبة', en: 'Shaping Solid Materials', engine: 'states', engineType: 'classification', c1: '#6366f1', c2: '#1e1b4b', icon: '🔷' },
  { id: 'exp_7',  num: 7,  dept: 'chemistry', grade: 3,  curriculum: 'both',      topic: 'المخاليط والفصل', topicEn: 'Mixtures & Separation', ar: 'طرق فصل المخاليط', en: 'Separating Mixtures', engine: 'separation', engineType: 'chemistry', c1: '#0891b2', c2: '#164e63', icon: '⚗️' },
  { id: 'exp_8',  num: 8,  dept: 'chemistry', grade: 4,  curriculum: 'both',      topic: 'التغيرات الكيميائية', topicEn: 'Chemical Changes', ar: 'التغيرات الفيزيائية والكيميائية', en: 'Physical & Chemical Changes', engine: 'states', engineType: 'chemistry', c1: '#f97316', c2: '#7c2d12', icon: '⚗️' },
  { id: 'exp_9',  num: 9,  dept: 'chemistry', grade: 6,  curriculum: 'both',      topic: 'الحموض والقواعد', topicEn: 'Acids & Bases', ar: 'الكواشف والرقم الهيدروجيني', en: 'Indicators & pH Scale', engine: 'ph_scale', engineType: 'chemistry', c1: '#06b6d4', c2: '#164e63', icon: '🧫' },
  { id: 'exp_10', num: 10, dept: 'chemistry', grade: 7,  curriculum: 'both',      topic: 'الحموض والقواعد', topicEn: 'Acids & Bases', ar: 'تفاعل التعادل والأملاح', en: 'Neutralization & Salts', engine: 'titration', engineType: 'chemistry', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🧪' },
  { id: 'exp_11', num: 11, dept: 'chemistry', grade: 7,  curriculum: 'both',      topic: 'البنية الذرية والروابط', topicEn: 'Atomic Structure & Bonding', ar: 'العناصر والمركبات', en: 'Elements & Compounds', engine: 'mol_bond', engineType: 'chemistry', c1: '#7c3aed', c2: '#2e1065', icon: '🔗' },
  { id: 'exp_12', num: 12, dept: 'chemistry', grade: 7,  curriculum: 'both',      topic: 'التحليل النوعي', topicEn: 'Qualitative Analysis', ar: 'الكشف عن الغازات', en: 'Testing for Gases', engine: 'radicals', engineType: 'classification', c1: '#14b8a6', c2: '#115e59', icon: '💨' },
  { id: 'exp_13', num: 13, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'طرق الفصل', topicEn: 'Separation Techniques', ar: 'الكروماتوغرافيا', en: 'Chromatography', engine: 'separation', engineType: 'chemistry', c1: '#0891b2', c2: '#164e63', icon: '🌈' },
  { id: 'exp_14', num: 14, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'المحاليل والذائبية', topicEn: 'Solutions & Solubility', ar: 'منحنى الذائبية', en: 'Solubility Curve', engine: 'solubility', engineType: 'chemistry', c1: '#0284c7', c2: '#1e3a8a', icon: '📈' },
  { id: 'exp_15', num: 15, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'الكيمياء الحرارية', topicEn: 'Thermochemistry', ar: 'التفاعلات الطاردة والماصة للحرارة', en: 'Exothermic & Endothermic Reactions', engine: 'thermo', engineType: 'chemistry', c1: '#dc2626', c2: '#7f1d1d', icon: '🔥' },
  { id: 'exp_16', num: 16, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'نشاط الفلزات', topicEn: 'Metal Reactivity', ar: 'سلسلة النشاط الكيميائي', en: 'Reactivity Series of Metals', engine: 'electrochem', engineType: 'chemistry', c1: '#eab308', c2: '#713f12', icon: '⚡' },
  { id: 'exp_17', num: 17, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'الأكسدة والتآكل', topicEn: 'Oxidation & Corrosion', ar: 'صدأ الحديد والوقاية منه', en: 'Rusting of Iron & Prevention', engine: 'electrochem', engineType: 'chemistry', c1: '#f97316', c2: '#7c2d12', icon: '🛡️' },
  { id: 'exp_18', num: 18, dept: 'chemistry', grade: 8,  curriculum: 'both',      topic: 'الحسابات الكيميائية', topicEn: 'Stoichiometry', ar: 'قانون حفظ الكتلة', en: 'Conservation of Mass', engine: 'stoich', engineType: 'chemistry', c1: '#0d9488', c2: '#134e4a', icon: '⚖️' },
  { id: 'exp_19', num: 19, dept: 'chemistry', grade: 9,  curriculum: 'both',      topic: 'الروابط الكيميائية', topicEn: 'Chemical Bonding', ar: 'المركبات الأيونية والتساهمية', en: 'Ionic & Covalent Compounds', engine: 'mol_bond', engineType: 'chemistry', c1: '#7c3aed', c2: '#2e1065', icon: '🔗' },
  { id: 'exp_20', num: 20, dept: 'chemistry', grade: 9,  curriculum: 'both',      topic: 'تحضير الأملاح', topicEn: 'Salt Preparation', ar: 'التبلور والترسيب', en: 'Crystallization & Precipitation', engine: 'solubility', engineType: 'chemistry', c1: '#38bdf8', c2: '#0c4a6e', icon: '💎' },
  { id: 'exp_21', num: 21, dept: 'chemistry', grade: 10, curriculum: 'both',      topic: 'التحليل النوعي', topicEn: 'Qualitative Analysis', ar: 'اختبارات اللهب', en: 'Flame Tests', engine: 'flame', engineType: 'classification', c1: '#f97316', c2: '#7c2d12', icon: '🔥' },
  { id: 'exp_22', num: 22, dept: 'chemistry', grade: 10, curriculum: 'both',      topic: 'الحسابات الكيميائية', topicEn: 'Stoichiometry', ar: 'الصيغة الأولية والمول', en: 'Empirical Formula & The Mole', engine: 'stoich', engineType: 'chemistry', c1: '#0d9488', c2: '#134e4a', icon: '⚖️' },
  { id: 'exp_23', num: 23, dept: 'chemistry', grade: 10, curriculum: 'cambridge', topic: 'طرق الفصل والتنقية', topicEn: 'Separation & Purification', ar: 'التقطير التجزيئي', en: 'Fractional Distillation', engine: 'separation', engineType: 'chemistry', c1: '#0891b2', c2: '#164e63', icon: '⚗️' },
  { id: 'exp_24', num: 24, dept: 'chemistry', grade: 10, curriculum: 'cambridge', topic: 'التحليل النوعي', topicEn: 'Qualitative Analysis', ar: 'التحليل النوعي للأيونات', en: 'Qualitative Ion Analysis', engine: 'radicals', engineType: 'classification', c1: '#a855f7', c2: '#4c1d95', icon: '🔬' },
  { id: 'exp_25', num: 25, dept: 'chemistry', grade: 10, curriculum: 'both',      topic: 'الكيمياء العضوية', topicEn: 'Organic Chemistry', ar: 'الألكانات والألكينات', en: 'Alkanes & Alkenes', engine: 'organic', engineType: 'chemistry', c1: '#e11d48', c2: '#881337', icon: '⬡' },
  { id: 'exp_26', num: 26, dept: 'chemistry', grade: 11, curriculum: 'both',      topic: 'الكيمياء الحرارية', topicEn: 'Thermochemistry', ar: 'المسعر الحراري وقانون هس', en: "Calorimetry & Hess's Law", engine: 'thermo', engineType: 'chemistry', c1: '#dc2626', c2: '#7f1d1d', icon: '🔥' },
  { id: 'exp_27', num: 27, dept: 'chemistry', grade: 11, curriculum: 'both',      topic: 'الاتزان الكيميائي', topicEn: 'Chemical Equilibrium', ar: 'الاتزان الكيميائي', en: 'Chemical Equilibrium', engine: 'equilib', engineType: 'chemistry', c1: '#14b8a6', c2: '#115e59', icon: '🔄' },
  { id: 'exp_28', num: 28, dept: 'chemistry', grade: 11, curriculum: 'both',      topic: 'سرعة التفاعل', topicEn: 'Reaction Kinetics', ar: 'سرعة التفاعل الكيميائي', en: 'Reaction Kinetics', engine: 'kinetics', engineType: 'chemistry', c1: '#0891b2', c2: '#164e63', icon: '⏱️' },
  { id: 'exp_29', num: 29, dept: 'chemistry', grade: 11, curriculum: 'both',      topic: 'الكيمياء العضوية', topicEn: 'Organic Chemistry', ar: 'الألدهيدات والكيتونات والأسترة', en: 'Aldehydes, Ketones & Esterification', engine: 'organic', engineType: 'chemistry', c1: '#e11d48', c2: '#881337', icon: '⬡' },
  { id: 'exp_30', num: 30, dept: 'chemistry', grade: 12, curriculum: 'both',      topic: 'الحموض والقواعد', topicEn: 'Acids & Bases', ar: 'المحاليل المنظمة', en: 'Buffer Solutions', engine: 'ph_scale', engineType: 'chemistry', c1: '#06b6d4', c2: '#164e63', icon: '🧫' },
  { id: 'exp_31', num: 31, dept: 'chemistry', grade: 12, curriculum: 'both',      topic: 'اتزان الذائبية', topicEn: 'Solubility Equilibrium', ar: 'ثابت حاصل الإذابة', en: 'Solubility Product (Ksp)', engine: 'solubility', engineType: 'chemistry', c1: '#0284c7', c2: '#1e3a8a', icon: '🧂' },
  { id: 'exp_32', num: 32, dept: 'chemistry', grade: 12, curriculum: 'both',      topic: 'الكيمياء الكهربائية', topicEn: 'Electrochemistry', ar: 'الخلايا الغلفانية', en: 'Galvanic Cells', engine: 'electrochem', engineType: 'chemistry', c1: '#eab308', c2: '#713f12', icon: '🔋' },
  { id: 'exp_33', num: 33, dept: 'chemistry', grade: 12, curriculum: 'both',      topic: 'الكيمياء الكهربائية', topicEn: 'Electrochemistry', ar: 'التحليل الكهربائي وقوانين فاراداي', en: "Electrolysis & Faraday's Laws", engine: 'electrochem', engineType: 'chemistry', c1: '#f59e0b', c2: '#78350f', icon: '⚡' },
  { id: 'exp_34', num: 34, dept: 'chemistry', grade: 12, curriculum: 'both',      topic: 'التحليل الحجمي', topicEn: 'Volumetric Analysis', ar: 'معايرة الأكسدة والاختزال', en: 'Redox Titration', engine: 'titration', engineType: 'chemistry', c1: '#a855f7', c2: '#4c1d95', icon: '🧪' },
  { id: 'exp_35', num: 35, dept: 'chemistry', grade: 12, curriculum: 'cambridge', topic: 'العناصر الانتقالية', topicEn: 'Transition Elements', ar: 'العناصر الانتقالية', en: 'Transition Elements', engine: 'mol_shape', engineType: 'chemistry', c1: '#8b5cf6', c2: '#3b0764', icon: '⚛️' },
  { id: 'exp_36', num: 36, dept: 'chemistry', grade: 12, curriculum: 'cambridge', topic: 'التحليل الآلي', topicEn: 'Instrumental Analysis', ar: 'التحليل الطيفي للمركبات العضوية', en: 'Organic Spectroscopy', engine: 'spectro', engineType: 'chemistry', c1: '#ec4899', c2: '#831843', icon: '🌈' },

  /* ============================================================================
   * 2. PHYSICS — الفيزياء (54 تجربة) · Flagship #2: Ohm's Law
   * ============================================================================ */
  { id: 'exp_37', num: 37, dept: 'physics', grade: 9,  curriculum: 'both',      flagship: true, topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'قانون أوم والمقاومات', en: "Ohm's Law & Resistors", engine: 'ohm', engineType: 'circuit', c1: '#6366f1', c2: '#1e1b4b', icon: '⚡' },
  { id: 'exp_38', num: 38, dept: 'physics', grade: 1,  curriculum: 'both',      topic: 'القوى والحركة', topicEn: 'Forces & Motion', ar: 'الدفع والسحب', en: 'Pushes & Pulls', engine: 'force', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '➡️' },
  { id: 'exp_39', num: 39, dept: 'physics', grade: 1,  curriculum: 'both',      topic: 'الصوت والموجات', topicEn: 'Sound & Waves', ar: 'الصوت والاهتزاز', en: 'Sound & Vibration', engine: 'sound', engineType: 'physics', c1: '#a855f7', c2: '#3b0764', icon: '🔊' },
  { id: 'exp_40', num: 40, dept: 'physics', grade: 2,  curriculum: 'both',      topic: 'الضوء والبصريات', topicEn: 'Light & Optics', ar: 'الضوء والظلال', en: 'Light & Shadows', engine: 'optics', engineType: 'physics', c1: '#eab308', c2: '#713f12', icon: '💡' },
  { id: 'exp_41', num: 41, dept: 'physics', grade: 3,  curriculum: 'both',      topic: 'المغناطيسية', topicEn: 'Magnetism', ar: 'المغناطيسية والأقطاب', en: 'Magnetism & Poles', engine: 'magnetism', engineType: 'physics', c1: '#ef4444', c2: '#7f1d1d', icon: '🧲' },
  { id: 'exp_42', num: 42, dept: 'physics', grade: 3,  curriculum: 'both',      topic: 'الضوء والبصريات', topicEn: 'Light & Optics', ar: 'نفاذية الضوء في المواد', en: 'Light Transmission in Materials', engine: 'optics', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '🔦' },
  { id: 'exp_43', num: 43, dept: 'physics', grade: 3,  curriculum: 'both',      topic: 'القياس والقوى', topicEn: 'Measurement & Forces', ar: 'قياس القوة والكتلة والحجم', en: 'Measuring Force, Mass & Volume', engine: 'force', engineType: 'physics', c1: '#6366f1', c2: '#1e1b4b', icon: '⚖️' },
  { id: 'exp_44', num: 44, dept: 'physics', grade: 4,  curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'الموصلات والعوازل الكهربائية', en: 'Electrical Conductors & Insulators', engine: 'ohm', engineType: 'circuit', c1: '#f59e0b', c2: '#78350f', icon: '🔌' },
  { id: 'exp_45', num: 45, dept: 'physics', grade: 5,  curriculum: 'both',      topic: 'القوى والحركة', topicEn: 'Forces & Motion', ar: 'مقاومة الهواء والماء', en: 'Air & Water Resistance', engine: 'friction', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '🪂' },
  { id: 'exp_46', num: 46, dept: 'physics', grade: 5,  curriculum: 'both',      topic: 'الآلات والعزوم', topicEn: 'Machines & Torque', ar: 'الآلات البسيطة', en: 'Simple Machines', engine: 'torque', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '⚙️' },
  { id: 'exp_47', num: 47, dept: 'physics', grade: 5,  curriculum: 'jo',        topic: 'الضوء والبصريات', topicEn: 'Light & Optics', ar: 'تحلل الضوء بالمنشور', en: 'Light Dispersion with a Prism', engine: 'optics', engineType: 'physics', c1: '#ec4899', c2: '#831843', icon: '🌈' },
  { id: 'exp_48', num: 48, dept: 'physics', grade: 6,  curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'دارات التوالي والتوازي', en: 'Series & Parallel Circuits', engine: 'ohm', engineType: 'circuit', c1: '#6366f1', c2: '#1e1b4b', icon: '⚡' },
  { id: 'exp_49', num: 49, dept: 'physics', grade: 6,  curriculum: 'both',      topic: 'الطاقة', topicEn: 'Energy', ar: 'تحوّلات الطاقة وحفظها', en: 'Energy Transformations & Conservation', engine: 'energy', engineType: 'physics', c1: '#10b981', c2: '#064e3b', icon: '🔋' },
  { id: 'exp_50', num: 50, dept: 'physics', grade: 7,  curriculum: 'both',      topic: 'الموائع والكثافة', topicEn: 'Fluids & Density', ar: 'الكثافة ومبدأ أرخميدس', en: "Density & Archimedes' Principle", engine: 'density', engineType: 'physics', c1: '#0284c7', c2: '#0c4a6e', icon: '⚖️' },
  { id: 'exp_51', num: 51, dept: 'physics', grade: 7,  curriculum: 'both',      topic: 'الحركة', topicEn: 'Kinematics', ar: 'السرعة والتسارع', en: 'Speed & Acceleration', engine: 'forces_motion', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '🏎️' },
  { id: 'exp_52', num: 52, dept: 'physics', grade: 7,  curriculum: 'both',      topic: 'القوى والحركة', topicEn: 'Forces & Motion', ar: 'قوانين نيوتن', en: "Newton's Laws of Motion", engine: 'force', engineType: 'physics', c1: '#6366f1', c2: '#1e1b4b', icon: '🍎' },
  { id: 'exp_53', num: 53, dept: 'physics', grade: 7,  curriculum: 'both',      topic: 'الضوء والبصريات', topicEn: 'Light & Optics', ar: 'المرايا والعدسات', en: 'Mirrors & Lenses', engine: 'optics', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '🔍' },
  { id: 'exp_54', num: 54, dept: 'physics', grade: 7,  curriculum: 'both',      topic: 'الفيزياء الحرارية', topicEn: 'Thermal Physics', ar: 'طرق انتقال الحرارة والعزل', en: 'Heat Transfer & Insulation', engine: 'thermo', engineType: 'physics', c1: '#f97316', c2: '#7c2d12', icon: '🌡️' },
  { id: 'exp_55', num: 55, dept: 'physics', grade: 7,  curriculum: 'jo',        topic: 'الفيزياء الحرارية', topicEn: 'Thermal Physics', ar: 'التمدد الحراري', en: 'Thermal Expansion', engine: 'thermo', engineType: 'physics', c1: '#ef4444', c2: '#7f1d1d', icon: '🔥' },
  { id: 'exp_56', num: 56, dept: 'physics', grade: 8,  curriculum: 'both',      topic: 'الموائع والضغط', topicEn: 'Fluids & Pressure', ar: 'الضغط في السوائل والغازات', en: 'Pressure in Liquids & Gases', engine: 'fluid', engineType: 'physics', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🌊' },
  { id: 'exp_57', num: 57, dept: 'physics', grade: 8,  curriculum: 'both',      topic: 'العزوم والاتزان', topicEn: 'Torque & Equilibrium', ar: 'العزوم والاتزان', en: 'Moments & Equilibrium', engine: 'torque', engineType: 'physics', c1: '#8b5cf6', c2: '#3b0764', icon: '⚖️' },
  { id: 'exp_58', num: 58, dept: 'physics', grade: 8,  curriculum: 'both',      topic: 'الكهرومغناطيسية', topicEn: 'Electromagnetism', ar: 'المغناطيس الكهربائي والمحرك', en: 'Electromagnet & Motor', engine: 'magnetism', engineType: 'circuit', c1: '#ef4444', c2: '#7f1d1d', icon: '🧲' },
  { id: 'exp_59', num: 59, dept: 'physics', grade: 9,  curriculum: 'both',      topic: 'المرونة', topicEn: 'Elasticity', ar: 'قانون هوك', en: "Hooke's Law", engine: 'hooke', engineType: 'physics', c1: '#6366f1', c2: '#1e1b4b', icon: '🌀' },
  { id: 'exp_60', num: 60, dept: 'physics', grade: 9,  curriculum: 'both',      topic: 'الفيزياء الحرارية', topicEn: 'Thermal Physics', ar: 'السعة الحرارية والحرارة الكامنة', en: 'Specific & Latent Heat', engine: 'thermo', engineType: 'physics', c1: '#f97316', c2: '#7c2d12', icon: '🌡️' },
  { id: 'exp_61', num: 61, dept: 'physics', grade: 9,  curriculum: 'cambridge', topic: 'الموجات', topicEn: 'Waves', ar: 'تداخل الموجات', en: 'Wave Interference', engine: 'waves', engineType: 'physics', c1: '#a855f7', c2: '#3b0764', icon: '〰️' },
  { id: 'exp_62', num: 62, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'المتجهات والقوى', topicEn: 'Vectors & Forces', ar: 'جمع المتجهات', en: 'Vector Addition', engine: 'force', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '🧭' },
  { id: 'exp_63', num: 63, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الحركة والجاذبية', topicEn: 'Motion & Gravity', ar: 'السقوط الحر والجاذبية', en: 'Free Fall & Gravity', engine: 'gravity', engineType: 'physics', c1: '#6366f1', c2: '#1e1b4b', icon: '⬇️' },
  { id: 'exp_64', num: 64, dept: 'physics', grade: 10, curriculum: 'jo',        topic: 'الحركة في بعدين', topicEn: '2D Kinematics', ar: 'حركة المقذوفات', en: 'Projectile Motion', engine: 'projectile', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '🎯' },
  { id: 'exp_65', num: 65, dept: 'physics', grade: 10, curriculum: 'jo',        topic: 'القوى والحركة', topicEn: 'Forces & Motion', ar: 'الاحتكاك', en: 'Friction', engine: 'friction', engineType: 'physics', c1: '#f59e0b', c2: '#78350f', icon: '🧱' },
  { id: 'exp_66', num: 66, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الحركة الدورية', topicEn: 'Oscillations', ar: 'البندول البسيط', en: 'Simple Pendulum', engine: 'pendulum', engineType: 'physics', c1: '#8b5cf6', c2: '#3b0764', icon: '🕰️' },
  { id: 'exp_67', num: 67, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الضوء والبصريات', topicEn: 'Light & Optics', ar: 'انكسار الضوء وقانون سنل', en: "Light Refraction & Snell's Law", engine: 'optics', engineType: 'physics', c1: '#06b6d4', c2: '#164e63', icon: '💎' },
  { id: 'exp_68', num: 68, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الموجات', topicEn: 'Waves', ar: 'حوض التموجات', en: 'Ripple Tank Waves', engine: 'waves', engineType: 'physics', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🌊' },
  { id: 'exp_69', num: 69, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الصوت والموجات', topicEn: 'Sound & Acoustics', ar: 'سرعة الصوت والصدى والرنين', en: 'Speed of Sound, Echo & Resonance', engine: 'sound', engineType: 'physics', c1: '#a855f7', c2: '#3b0764', icon: '🔊' },
  { id: 'exp_70', num: 70, dept: 'physics', grade: 10, curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'المقاومة النوعية للسلك', en: 'Wire Resistivity', engine: 'ohm', engineType: 'circuit', c1: '#6366f1', c2: '#1e1b4b', icon: '🧵' },
  { id: 'exp_71', num: 71, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'القياس العلمي', topicEn: 'Scientific Measurement', ar: 'دقة القياس وعدم اليقين', en: 'Measurement Precision & Uncertainty', engine: 'force', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '📏' },
  { id: 'exp_72', num: 72, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الزخم والتصادمات', topicEn: 'Momentum & Collisions', ar: 'الزخم الخطي والتصادمات', en: 'Linear Momentum & Collisions', engine: 'collision', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '💥' },
  { id: 'exp_73', num: 73, dept: 'physics', grade: 11, curriculum: 'cambridge', topic: 'المرونة والمواد', topicEn: 'Elasticity & Materials', ar: 'معامل يونغ للمرونة', en: "Young's Modulus of Elasticity", engine: 'hooke', engineType: 'physics', c1: '#6366f1', c2: '#1e1b4b', icon: '🏗️' },
  { id: 'exp_74', num: 74, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الموائع', topicEn: 'Fluid Dynamics', ar: 'اللزوجة والسرعة الحدية', en: 'Viscosity & Terminal Velocity', engine: 'fluid', engineType: 'physics', c1: '#0284c7', c2: '#0c4a6e', icon: '💧' },
  { id: 'exp_75', num: 75, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الفيزياء الحرارية', topicEn: 'Thermal Physics', ar: 'قوانين الغازات المثالية', en: 'Ideal Gas Laws', engine: 'gas', engineType: 'physics', c1: '#ea580c', c2: '#7c2d12', icon: '💨' },
  { id: 'exp_76', num: 76, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'القوة الدافعة والمقاومة الداخلية', en: 'EMF & Internal Resistance', engine: 'ohm', engineType: 'circuit', c1: '#eab308', c2: '#713f12', icon: '🔋' },
  { id: 'exp_77', num: 77, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'قوانين كيرشوف وقنطرة ويتستون', en: "Kirchhoff's Laws & Wheatstone Bridge", engine: 'ohm', engineType: 'circuit', c1: '#6366f1', c2: '#1e1b4b', icon: '⚡' },
  { id: 'exp_78', num: 78, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'الموجات', topicEn: 'Waves', ar: 'الموجات الموقوفة', en: 'Standing Waves', engine: 'waves', engineType: 'physics', c1: '#a855f7', c2: '#3b0764', icon: '🎸' },
  { id: 'exp_79', num: 79, dept: 'physics', grade: 11, curriculum: 'both',      topic: 'البصريات الموجية', topicEn: 'Wave Optics', ar: 'الشق المزدوج ومحزوز الحيود', en: 'Double-Slit & Diffraction Grating', engine: 'waves', engineType: 'physics', c1: '#ec4899', c2: '#831843', icon: '🌈' },
  { id: 'exp_80', num: 80, dept: 'physics', grade: 11, curriculum: 'jo',        topic: 'الكهرباء الساكنة', topicEn: 'Electrostatics', ar: 'المجال والجهد الكهربائي', en: 'Electric Field & Potential', engine: 'coulomb', engineType: 'circuit', c1: '#38bdf8', c2: '#0c4a6e', icon: '⚡' },
  { id: 'exp_81', num: 81, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الميكانيكا المتقدمة', topicEn: 'Advanced Mechanics', ar: 'الحركة الدائرية والقوة المركزية', en: 'Circular Motion & Centripetal Force', engine: 'gravity', engineType: 'physics', c1: '#818cf8', c2: '#1e1b4b', icon: '🌀' },
  { id: 'exp_82', num: 82, dept: 'physics', grade: 12, curriculum: 'cambridge', topic: 'الاهتزازات', topicEn: 'Oscillations', ar: 'الحركة التوافقية البسيطة', en: 'Simple Harmonic Motion', engine: 'pendulum', engineType: 'physics', c1: '#8b5cf6', c2: '#3b0764', icon: '〰️' },
  { id: 'exp_83', num: 83, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الكهرباء والدارات', topicEn: 'Electricity & Circuits', ar: 'شحن وتفريغ المكثف', en: 'Capacitor Charging & Discharging', engine: 'capacitor', engineType: 'circuit', c1: '#06b6d4', c2: '#164e63', icon: '🔌' },
  { id: 'exp_84', num: 84, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الكهرومغناطيسية', topicEn: 'Electromagnetism', ar: 'القوة المغناطيسية', en: 'Magnetic Force', engine: 'magnetism', engineType: 'circuit', c1: '#ef4444', c2: '#7f1d1d', icon: '🧲' },
  { id: 'exp_85', num: 85, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الكهرومغناطيسية', topicEn: 'Electromagnetism', ar: 'الحث الكهرومغناطيسي والمحولات', en: 'Electromagnetic Induction & Transformers', engine: 'magnetism', engineType: 'circuit', c1: '#6366f1', c2: '#1e1b4b', icon: '⚡' },
  { id: 'exp_86', num: 86, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'دارات التيار المتردد', topicEn: 'AC Circuits', ar: 'دارات التيار المتردد والرنين', en: 'AC Circuits & Resonance', engine: 'capacitor', engineType: 'circuit', c1: '#818cf8', c2: '#1e1b4b', icon: '📡' },
  { id: 'exp_87', num: 87, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الفيزياء الحديثة', topicEn: 'Modern Physics', ar: 'الظاهرة الكهروضوئية', en: 'Photoelectric Effect', engine: 'quantum', engineType: 'physics', c1: '#a855f7', c2: '#4c1d95', icon: '✨' },
  { id: 'exp_88', num: 88, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الفيزياء الحديثة', topicEn: 'Modern Physics', ar: 'الأطياف الذرية', en: 'Atomic Spectra', engine: 'quantum', engineType: 'physics', c1: '#ec4899', c2: '#831843', icon: '🌈' },
  { id: 'exp_89', num: 89, dept: 'physics', grade: 12, curriculum: 'both',      topic: 'الفيزياء النووية', topicEn: 'Nuclear Physics', ar: 'الاضمحلال الإشعاعي وعمر النصف', en: 'Radioactive Decay & Half-Life', engine: 'atom', engineType: 'physics', c1: '#eab308', c2: '#713f12', icon: '☢️' },
  { id: 'exp_90', num: 90, dept: 'physics', grade: 12, curriculum: 'cambridge', topic: 'الفيزياء الطبية', topicEn: 'Medical Physics', ar: 'الفيزياء الطبية والأشعة', en: 'Medical Physics & X-Rays', engine: 'quantum', engineType: 'physics', c1: '#38bdf8', c2: '#0c4a6e', icon: '🩻' },

  /* ============================================================================
   * 3. BIOLOGY — علم الأحياء (34 تجربة) · Flagship #3: Photosynthesis
   * ============================================================================ */
  { id: 'exp_91',  num: 91,  dept: 'biology', grade: 6,  curriculum: 'both',      flagship: true, topic: 'فسيولوجيا النبات', topicEn: 'Plant Physiology', ar: 'البناء الضوئي', en: 'Photosynthesis', engine: 'photo', engineType: 'growth', c1: '#10b981', c2: '#064e3b', icon: '🌿' },
  { id: 'exp_92',  num: 92,  dept: 'biology', grade: 1,  curriculum: 'both',      topic: 'الإنسان والحواس', topicEn: 'Human Senses', ar: 'الحواس الخمس', en: 'The Five Senses', engine: 'neuron', engineType: 'classification', c1: '#34d399', c2: '#064e3b', icon: '👂' },
  { id: 'exp_93',  num: 93,  dept: 'biology', grade: 1,  curriculum: 'both',      topic: 'التصنيف الحيوي', topicEn: 'Biological Classification', ar: 'الكائنات الحية وغير الحية', en: 'Living & Non-Living Things', engine: 'micro', engineType: 'classification', c1: '#10b981', c2: '#064e3b', icon: '🌱' },
  { id: 'exp_94',  num: 94,  dept: 'biology', grade: 1,  curriculum: 'both',      topic: 'علم النبات', topicEn: 'Botany', ar: 'أجزاء النبات', en: 'Parts of a Plant', engine: 'photo', engineType: 'growth', c1: '#22c55e', c2: '#14532d', icon: '🪴' },
  { id: 'exp_95',  num: 95,  dept: 'biology', grade: 1,  curriculum: 'both',      topic: 'علم النبات', topicEn: 'Botany', ar: 'إنبات البذور', en: 'Seed Germination', engine: 'photo', engineType: 'growth', c1: '#34d399', c2: '#064e3b', icon: '🌱' },
  { id: 'exp_96',  num: 96,  dept: 'biology', grade: 2,  curriculum: 'both',      topic: 'علم البيئة', topicEn: 'Ecology', ar: 'المواطن البيئية والتكيّف', en: 'Habitats & Adaptation', engine: 'eco', engineType: 'classification', c1: '#10b981', c2: '#064e3b', icon: '🌍' },
  { id: 'exp_97',  num: 97,  dept: 'biology', grade: 2,  curriculum: 'both',      topic: 'علم البيئة', topicEn: 'Ecology', ar: 'السلاسل والشبكات الغذائية', en: 'Food Chains & Webs', engine: 'eco', engineType: 'growth', c1: '#14b8a6', c2: '#115e59', icon: '🦊' },
  { id: 'exp_98',  num: 98,  dept: 'biology', grade: 3,  curriculum: 'both',      topic: 'النقل في النبات', topicEn: 'Plant Transport', ar: 'انتقال الماء في النبات', en: 'Water Transport in Plants', engine: 'osmosis', engineType: 'growth', c1: '#06b6d4', c2: '#164e63', icon: '💧' },
  { id: 'exp_99',  num: 99,  dept: 'biology', grade: 3,  curriculum: 'both',      topic: 'التصنيف الحيوي', topicEn: 'Taxonomy', ar: 'تصنيف الحيوانات', en: 'Animal Classification', engine: 'micro', engineType: 'classification', c1: '#34d399', c2: '#064e3b', icon: '🦋' },
  { id: 'exp_100', num: 100, dept: 'biology', grade: 4,  curriculum: 'both',      topic: 'علم النبات', topicEn: 'Botany', ar: 'تصنيف النباتات وأجزاء الزهرة', en: 'Plant Classification & Flower Parts', engine: 'photo', engineType: 'classification', c1: '#22c55e', c2: '#14532d', icon: '🌺' },
  { id: 'exp_101', num: 101, dept: 'biology', grade: 4,  curriculum: 'cambridge', topic: 'جسم الإنسان', topicEn: 'Human Body', ar: 'الهيكل العظمي والعضلات', en: 'Skeleton & Muscles', engine: 'physiology', engineType: 'classification', c1: '#10b981', c2: '#064e3b', icon: '🦴' },
  { id: 'exp_102', num: 102, dept: 'biology', grade: 5,  curriculum: 'both',      topic: 'تكاثر النبات', topicEn: 'Plant Reproduction', ar: 'التلقيح وانتشار البذور', en: 'Pollination & Seed Dispersal', engine: 'photo', engineType: 'growth', c1: '#34d399', c2: '#064e3b', icon: '🌼' },
  { id: 'exp_103', num: 103, dept: 'biology', grade: 5,  curriculum: 'both',      topic: 'أجهزة الجسم', topicEn: 'Human Systems', ar: 'الجهاز الهضمي', en: 'Digestive System', engine: 'enzyme', engineType: 'growth', c1: '#f59e0b', c2: '#78350f', icon: '🍎' },
  { id: 'exp_104', num: 104, dept: 'biology', grade: 5,  curriculum: 'both',      topic: 'أجهزة الجسم', topicEn: 'Human Systems', ar: 'الجهاز التنفسي', en: 'Respiratory System', engine: 'physiology', engineType: 'growth', c1: '#38bdf8', c2: '#0c4a6e', icon: '🫁' },
  { id: 'exp_105', num: 105, dept: 'biology', grade: 5,  curriculum: 'both',      topic: 'أجهزة الجسم', topicEn: 'Human Systems', ar: 'الجهاز الدوري ونبض القلب', en: 'Circulatory System & Heart Rate', engine: 'physiology', engineType: 'growth', c1: '#ef4444', c2: '#7f1d1d', icon: '❤️' },
  { id: 'exp_106', num: 106, dept: 'biology', grade: 6,  curriculum: 'both',      topic: 'علم الخلية', topicEn: 'Cell Biology', ar: 'الخلية تحت المجهر', en: 'Cells Under the Microscope', engine: 'micro', engineType: 'classification', c1: '#10b981', c2: '#064e3b', icon: '🔬' },
  { id: 'exp_107', num: 107, dept: 'biology', grade: 6,  curriculum: 'both',      topic: 'الأحياء الدقيقة', topicEn: 'Microbiology', ar: 'الفطريات والتحلل الحيوي', en: 'Fungi & Decomposition', engine: 'micro', engineType: 'growth', c1: '#14b8a6', c2: '#115e59', icon: '🍄' },
  { id: 'exp_108', num: 108, dept: 'biology', grade: 7,  curriculum: 'both',      topic: 'التصنيف الحيوي', topicEn: 'Taxonomy', ar: 'المفاتيح التصنيفية', en: 'Dichotomous Classification Keys', engine: 'micro', engineType: 'classification', c1: '#22c55e', c2: '#14532d', icon: '🔑' },
  { id: 'exp_109', num: 109, dept: 'biology', grade: 8,  curriculum: 'both',      topic: 'الكيمياء الحيوية', topicEn: 'Biochemistry', ar: 'الاختبارات الغذائية', en: 'Biochemical Food Tests', engine: 'enzyme', engineType: 'classification', c1: '#f59e0b', c2: '#78350f', icon: '🧪' },
  { id: 'exp_110', num: 110, dept: 'biology', grade: 8,  curriculum: 'both',      topic: 'النقل الخلوي', topicEn: 'Cell Transport', ar: 'الأسموزية والانتشار', en: 'Osmosis & Diffusion', engine: 'osmosis', engineType: 'growth', c1: '#06b6d4', c2: '#164e63', icon: '💧' },
  { id: 'exp_111', num: 111, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'فسيولوجيا النبات', topicEn: 'Plant Physiology', ar: 'النتح في النبات', en: 'Plant Transpiration', engine: 'osmosis', engineType: 'growth', c1: '#10b981', c2: '#064e3b', icon: '🌿' },
  { id: 'exp_112', num: 112, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'الكيمياء الحيوية', topicEn: 'Biochemistry', ar: 'الإنزيمات', en: 'Enzyme Activity', engine: 'enzyme', engineType: 'growth', c1: '#34d399', c2: '#064e3b', icon: '🧬' },
  { id: 'exp_113', num: 113, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'الطاقة الخلوية', topicEn: 'Cellular Energy', ar: 'التنفس الخلوي', en: 'Cellular Respiration', engine: 'physiology', engineType: 'growth', c1: '#14b8a6', c2: '#115e59', icon: '🫁' },
  { id: 'exp_114', num: 114, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'أجهزة الجسم', topicEn: 'Human Physiology', ar: 'الكلية الاصطناعية', en: 'Artificial Kidney & Dialysis', engine: 'osmosis', engineType: 'growth', c1: '#38bdf8', c2: '#0c4a6e', icon: '🩺' },
  { id: 'exp_115', num: 115, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'الجهاز العصبي', topicEn: 'Nervous System', ar: 'زمن الاستجابة العصبية', en: 'Neural Reaction Time', engine: 'neuron', engineType: 'growth', c1: '#a855f7', c2: '#3b0764', icon: '🧠' },
  { id: 'exp_116', num: 116, dept: 'biology', grade: 9,  curriculum: 'both',      topic: 'علم البيئة', topicEn: 'Ecology', ar: 'التقدير البيئي بالمربعات القياسية', en: 'Quadrat Ecological Sampling', engine: 'eco', engineType: 'classification', c1: '#22c55e', c2: '#14532d', icon: '📊' },
  { id: 'exp_117', num: 117, dept: 'biology', grade: 10, curriculum: 'both',      topic: 'الأحياء الدقيقة', topicEn: 'Microbiology', ar: 'الزراعة البكتيرية والمضادات الحيوية', en: 'Bacterial Culture & Antibiotics', engine: 'micro', engineType: 'growth', c1: '#10b981', c2: '#064e3b', icon: '🧫' },
  { id: 'exp_118', num: 118, dept: 'biology', grade: 10, curriculum: 'cambridge', topic: 'فسيولوجيا النبات', topicEn: 'Plant Physiology', ar: 'الانتحاء في النبات', en: 'Plant Tropisms', engine: 'photo', engineType: 'growth', c1: '#34d399', c2: '#064e3b', icon: '🌻' },
  { id: 'exp_119', num: 119, dept: 'biology', grade: 11, curriculum: 'cambridge', topic: 'علم الخلية', topicEn: 'Cell Biology', ar: 'نفاذية الغشاء الخلوي والبلزمة', en: 'Membrane Permeability & Plasmolysis', engine: 'osmosis', engineType: 'growth', c1: '#06b6d4', c2: '#164e63', icon: '🔬' },
  { id: 'exp_120', num: 120, dept: 'biology', grade: 11, curriculum: 'both',      topic: 'علم الخلية', topicEn: 'Cell Biology', ar: 'الانقسام الخلوي', en: 'Cell Division & Mitosis', engine: 'mitosis', engineType: 'growth', c1: '#10b981', c2: '#064e3b', icon: '🦠' },
  { id: 'exp_121', num: 121, dept: 'biology', grade: 11, curriculum: 'both',      topic: 'علم الأنسجة', topicEn: 'Histology', ar: 'الأنسجة النباتية والدم', en: 'Plant Tissues & Blood Cells', engine: 'micro', engineType: 'classification', c1: '#ef4444', c2: '#7f1d1d', icon: '🩸' },
  { id: 'exp_122', num: 122, dept: 'biology', grade: 12, curriculum: 'both',      topic: 'التقانة الحيوية', topicEn: 'Biotechnology', ar: 'استخلاص الحمض النووي والهندسة الوراثية', en: 'DNA Extraction & Gel Electrophoresis', engine: 'gel', engineType: 'classification', c1: '#8b5cf6', c2: '#3b0764', icon: '🧬' },
  { id: 'exp_123', num: 123, dept: 'biology', grade: 12, curriculum: 'both',      topic: 'علم الوراثة', topicEn: 'Genetics', ar: 'الوراثة المندلية ومربع كاي', en: 'Mendelian Genetics & Chi-Squared', engine: 'genetics', engineType: 'classification', c1: '#34d399', c2: '#064e3b', icon: '🧬' },
  { id: 'exp_124', num: 124, dept: 'biology', grade: 12, curriculum: 'both',      topic: 'علم وظائف الأعضاء', topicEn: 'Physiology', ar: 'الاتزان الداخلي والسيال العصبي', en: 'Homeostasis & Action Potential', engine: 'neuron', engineType: 'growth', c1: '#a855f7', c2: '#4c1d95', icon: '🧠' },

  /* ============================================================================
   * 4. EARTH SCIENCE — علوم الأرض (19 تجربة) · Flagship #4: Tectonic Plates
   * ============================================================================ */
  { id: 'exp_125', num: 125, dept: 'earth', grade: 7,  curriculum: 'both', flagship: true, topic: 'الجيولوجيا والتكتونيات', topicEn: 'Geology & Tectonics', ar: 'الصفائح التكتونية والزلازل', en: 'Tectonic Plates & Earthquakes', engine: 'plates', engineType: 'earth', c1: '#a855f7', c2: '#3b0764', icon: '🌍' },
  { id: 'exp_126', num: 126, dept: 'earth', grade: 1,  curriculum: 'both', topic: 'الطقس والمناخ', topicEn: 'Weather & Climate', ar: 'الطقس والفصول الأربعة', en: 'Weather & Four Seasons', engine: 'climate', engineType: 'earth', c1: '#38bdf8', c2: '#0c4a6e', icon: '🌤️' },
  { id: 'exp_127', num: 127, dept: 'earth', grade: 2,  curriculum: 'both', topic: 'التربة والصخور', topicEn: 'Soil & Rocks', ar: 'أنواع التربة', en: 'Soil Types & Composition', engine: 'eco', engineType: 'earth', c1: '#a855f7', c2: '#3b0764', icon: '🪨' },
  { id: 'exp_128', num: 128, dept: 'earth', grade: 2,  curriculum: 'both', topic: 'الأرض والفلك', topicEn: 'Earth & Astronomy', ar: 'الليل والنهار وحركة الأرض', en: "Day, Night & Earth's Motion", engine: 'orbit', engineType: 'earth', c1: '#6366f1', c2: '#1e1b4b', icon: '🌍' },
  { id: 'exp_129', num: 129, dept: 'earth', grade: 3,  curriculum: 'both', topic: 'الجيولوجيا التاريخية', topicEn: 'Historical Geology', ar: 'تشكل الأحافير', en: 'Fossil Formation', engine: 'dating', engineType: 'earth', c1: '#f59e0b', c2: '#78350f', icon: '🦴' },
  { id: 'exp_130', num: 130, dept: 'earth', grade: 3,  curriculum: 'both', topic: 'الغلاف المائي', topicEn: 'Hydrosphere', ar: 'دورة الماء', en: 'The Water Cycle', engine: 'climate', engineType: 'earth', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🌧️' },
  { id: 'exp_131', num: 131, dept: 'earth', grade: 4,  curriculum: 'both', topic: 'تركيب الأرض', topicEn: 'Earth Structure', ar: 'طبقات الأرض', en: 'Layers of the Earth', engine: 'plates', engineType: 'earth', c1: '#ea580c', c2: '#7c2d12', icon: '🌋' },
  { id: 'exp_132', num: 132, dept: 'earth', grade: 4,  curriculum: 'both', topic: 'العمليات الجيولوجية', topicEn: 'Geological Processes', ar: 'البراكين', en: 'Volcanoes', engine: 'plates', engineType: 'earth', c1: '#dc2626', c2: '#7f1d1d', icon: '🌋' },
  { id: 'exp_133', num: 133, dept: 'earth', grade: 4,  curriculum: 'jo',   topic: 'العمليات السطحية', topicEn: 'Surface Processes', ar: 'التجوية والتعرية', en: 'Weathering & Erosion', engine: 'glacier', engineType: 'earth', c1: '#06b6d4', c2: '#164e63', icon: '🏔️' },
  { id: 'exp_134', num: 134, dept: 'earth', grade: 5,  curriculum: 'jo',   topic: 'المعادن والصخور', topicEn: 'Minerals & Rocks', ar: 'الصخور والمعادن', en: 'Rocks & Minerals', engine: 'dating', engineType: 'earth', c1: '#a855f7', c2: '#4c1d95', icon: '💎' },
  { id: 'exp_135', num: 135, dept: 'earth', grade: 6,  curriculum: 'both', topic: 'الأرض والفلك', topicEn: 'Earth & Astronomy', ar: 'أطوار القمر والكسوف والخسوف', en: 'Moon Phases & Eclipses', engine: 'orbit', engineType: 'earth', c1: '#818cf8', c2: '#1e1b4b', icon: '🌗' },
  { id: 'exp_136', num: 136, dept: 'earth', grade: 8,  curriculum: 'both', topic: 'المناخ والبيئة', topicEn: 'Climate & Environment', ar: 'الاحتباس الحراري وتغير المناخ', en: 'Greenhouse Effect & Climate Change', engine: 'climate', engineType: 'earth', c1: '#ef4444', c2: '#7f1d1d', icon: '🌡️' },
  { id: 'exp_137', num: 137, dept: 'earth', grade: 9,  curriculum: 'jo',   topic: 'الهيدروجيولوجيا', topicEn: 'Hydrogeology', ar: 'المياه الجوفية والنفاذية', en: 'Groundwater & Permeability', engine: 'fluid', engineType: 'earth', c1: '#0284c7', c2: '#0c4a6e', icon: '💧' },
  { id: 'exp_138', num: 138, dept: 'earth', grade: 10, curriculum: 'jo',   topic: 'الأرصاد والمحيطات', topicEn: 'Meteorology & Oceans', ar: 'الخرائط الطقسية وتيارات المحيط', en: 'Weather Maps & Ocean Currents', engine: 'climate', engineType: 'earth', c1: '#0ea5e9', c2: '#0c4a6e', icon: '🌊' },
  { id: 'exp_139', num: 139, dept: 'earth', grade: 10, curriculum: 'both', topic: 'علوم البيئة', topicEn: 'Environmental Science', ar: 'جودة المياه وتنقيتها', en: 'Water Quality & Purification', engine: 'ph_scale', engineType: 'earth', c1: '#14b8a6', c2: '#115e59', icon: '💧' },
  { id: 'exp_140', num: 140, dept: 'earth', grade: 11, curriculum: 'jo',   topic: 'الجيولوجيا البنائية', topicEn: 'Structural Geology', ar: 'الخرائط الطبوغرافية والتأريخ النسبي', en: 'Topographic Maps & Relative Dating', engine: 'dating', engineType: 'earth', c1: '#a855f7', c2: '#3b0764', icon: '🗺️' },
  { id: 'exp_141', num: 141, dept: 'earth', grade: 11, curriculum: 'jo',   topic: 'علم الزلازل', topicEn: 'Seismology', ar: 'التثليث الزلزالي', en: 'Seismic Triangulation', engine: 'plates', engineType: 'earth', c1: '#c084fc', c2: '#3b0764', icon: '📡' },
  { id: 'exp_142', num: 142, dept: 'earth', grade: 12, curriculum: 'jo',   topic: 'الجيولوجيا التاريخية', topicEn: 'Historical Geology', ar: 'الخرائط الجيولوجية والتأريخ الإشعاعي', en: 'Geological Maps & Radiometric Dating', engine: 'dating', engineType: 'earth', c1: '#8b5cf6', c2: '#3b0764', icon: '⏳' },
  { id: 'exp_143', num: 143, dept: 'earth', grade: 12, curriculum: 'jo',   topic: 'الطاقة والفلك', topicEn: 'Energy & Astronomy', ar: 'الطاقة المتجددة والأرصاد الفلكية', en: 'Renewable Energy & Astronomy', engine: 'renewable', engineType: 'earth', c1: '#eab308', c2: '#713f12', icon: '☀️' }
];

// Backward-compatible export alias
export const RAW_354 = RAW_EXPERIMENTS;

function hydrateExperiment(item) {
  const sp = ENGINE_SPECS[item.engine] || ENGINE_SPECS.force;
  const vars = sp.variables.map((v) => ({ ...v }));
  const v1 = vars[0];
  const v2 = vars[1];

  const hydrated = {
    id: item.id,
    num: item.num,
    dept: item.dept,
    grade: item.grade || 10,
    curriculum: item.curriculum || 'both',
    flagship: Boolean(item.flagship),
    topic: item.topic,
    topicEn: item.topicEn,
    ar: item.ar,
    en: item.en,
    engine: item.engine,
    engineType: item.engineType || sp.engineType,
    c1: item.c1 || sp.palette.c1,
    c2: item.c2 || sp.palette.c2,
    icon: item.icon || sp.palette.icon,

    // Structured interactive variables (2 or 3 real independent variables with SI units)
    variables: vars,

    // Live formula definition + executable compute logic
    formula: {
      ar: `${item.icon} ${sp.formula.ar}`,
      en: `${item.icon} ${sp.formula.en}`,
      expression: sp.formula.expression,
      evaluate(val1, val2, lang = 'ar', val3 = undefined) {
        return evaluateExperiment(hydrated, val1, val2, lang, val3);
      }
    },

    // Tailored presets
    presets: { ...sp.presets },

    // Challenge Question (سؤال التحدي)
    challenge: {
      titleAr: 'سؤال التحدي',
      titleEn: 'Challenge Question',
      qAr: sp.challenge.qAr,
      qEn: sp.challenge.qEn,
      oAr: [...sp.challenge.oAr],
      oEn: [...sp.challenge.oEn],
      ans: sp.challenge.ans,
      explainAr: sp.challenge.explainAr,
      explainEn: sp.challenge.explainEn
    },

    // Backward-compatible flat properties
    formulaAr: `${item.icon} ${sp.formula.ar}`,
    formulaEn: `${item.icon} ${sp.formula.en}`,
    s1Ar: v1.labelAr, s1En: v1.labelEn, u1: v1.unit, min1: v1.min, max1: v1.max, def1: v1.default, step1: v1.step,
    s2Ar: v2.labelAr, s2En: v2.labelEn, u2: v2.unit, min2: v2.min, max2: v2.max, def2: v2.default, step2: v2.step
  };

  return hydrated;
}

export const EXPERIMENTS = RAW_EXPERIMENTS.map(hydrateExperiment);

export const departments = {
  chemistry: [],
  physics: [],
  biology: [],
  earth: []
};

EXPERIMENTS.forEach((exp) => {
  if (departments[exp.dept]) {
    departments[exp.dept].push(exp);
  }
});

export const allExpsFlat = [...EXPERIMENTS];

export function getExperimentById(id) {
  return EXPERIMENTS.find((e) => e.id === id) || null;
}
