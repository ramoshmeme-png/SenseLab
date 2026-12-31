/**
 * Pure scientific calculation engine for all 57 SenseLab simulation models
 * across all 6 canonical engineType categories:
 * growth | chemistry | circuit | physics | classification | earth
 */

/**
 * Exact strong acid (25 mL HCl, caM) + strong base (vbMl NaOH, 0.10 M) titration solver
 * with temperature-dependent water autoionization pKw(T) = 14.00 - 0.030 * (T - 25).
 * Uses continuous quadratic [H+] solution for smooth exact behavior through equivalence!
 */
export function calcTitrationPH(vbMl, caM, tempC = 25) {
  const vaL = 0.025;
  const vbL = Math.max(0, Number(vbMl) || 0) / 1000.0;
  const cbM = 0.10;
  const na = Math.max(0.001, Number(caM) || 0.10) * vaL;
  const nb = cbM * vbL;
  const vTot = Math.max(1e-6, vaL + vbL);
  const c = (na - nb) / vTot; // Net excess [H+] (positive = acidic, negative = basic)
  const pKw = Math.max(12.8, Math.min(14.7, 14.00 - 0.030 * ((Number(tempC) || 25) - 25)));
  const Kw = Math.pow(10, -pKw);
  const hPlus = 0.5 * (c + Math.sqrt(c * c + 4 * Kw));
  const ph = -Math.log10(Math.max(1e-15, hPlus));
  return Math.max(0.5, Math.min(13.8, ph));
}

export function getNeutralPH(tempC = 25) {
  const pKw = Math.max(12.8, Math.min(14.7, 14.00 - 0.030 * ((Number(tempC) || 25) - 25)));
  return pKw / 2;
}

/**
 * Evaluate live scientific output, state, exact numeric chart Y-value, axis labels,
 * audio frequency, milestone flag, sensory cue, and localized spoken summary.
 */
export function evaluateExperiment(exp, rawV1, rawV2, lang = 'ar', rawV3 = undefined) {
  const v1 = Number.isFinite(Number(rawV1)) ? Number(rawV1) : (exp.variables?.[0]?.default ?? exp.def1 ?? 0);
  const v2 = Number.isFinite(Number(rawV2)) ? Number(rawV2) : (exp.variables?.[1]?.default ?? exp.def2 ?? 1);
  const v3 = Number.isFinite(Number(rawV3)) ? Number(rawV3) : (exp.variables?.[2]?.default ?? 25);
  const min1 = exp.variables?.[0]?.min ?? exp.min1 ?? 0;
  const max1 = exp.variables?.[0]?.max ?? exp.max1 ?? 100;
  const ratio = Math.min(1, Math.max(0, (v1 - min1) / ((max1 - min1) || 1)));
  const eng = exp.engine || 'force';
  const isAr = lang === 'ar';

  let out = '';
  let state = '';
  let milestone = false;
  let freq = 440;
  let summary = '';
  let sensoryType = 'tone';
  let sensoryIntensity = 0.5;
  let yVal = null;
  let yLabelAr = 'الناتج العلمي';
  let yLabelEn = 'Output';
  let yUnit = '';
  let stateTone = 'info';

  switch (eng) {
    case 'titration': {
      const ph = calcTitrationPH(v1, v2, 25);
      const neutralPH = 7.0;
      yVal = ph;
      yLabelAr = 'الرقم الهيدروجيني (pH)';
      yLabelEn = 'pH';
      yUnit = 'pH';
      out = `pH: ${ph.toFixed(2)}`;
      milestone = Math.abs(ph - neutralPH) <= 0.25;
      state = ph < neutralPH - 0.25
        ? (isAr ? 'حمضي' : 'Acidic')
        : (milestone ? (isAr ? 'متعادل ✓' : 'Neutralized') : (isAr ? 'قاعدي' : 'Basic'));
      stateTone = milestone ? 'optimal' : (ph < neutralPH ? 'acid' : 'base');
      freq = Math.round(220 + ph * 45);
      sensoryType = milestone ? 'chime' : 'drop';
      sensoryIntensity = milestone ? 0.8 : Math.min(1, ph / 14);
      summary = isAr
        ? `الرقم الهيدروجيني ${ph.toFixed(2)}، والمحلول ${state}.`
        : `The pH is ${ph.toFixed(2)}, solution is ${state}.`;
      break;
    }

    case 'solubility': {
      const satLimit = 0.36 * v2;
      const dissolved = Math.min(v1, satLimit);
      const molarity = (dissolved / 58.44) / Math.max(0.001, v2 / 1000);
      const precip = Math.max(0, v1 - satLimit);
      yVal = molarity;
      yLabelAr = 'المولارية (M)';
      yLabelEn = 'Molarity (M)';
      yUnit = 'M';
      milestone = precip > 0;
      out = `${molarity.toFixed(2)} M`;
      state = precip > 0
        ? (isAr ? `مشبع (راسب ${precip.toFixed(0)}g)` : `Saturated (${precip.toFixed(0)}g solid)`)
        : (molarity > 3 ? (isAr ? 'مركز' : 'Concentrated') : (isAr ? 'غير مشبع' : 'Unsaturated'));
      stateTone = milestone ? 'warn' : 'optimal';
      freq = Math.round(200 + Math.min(600, molarity * 95));
      sensoryType = milestone ? 'chime' : 'drop';
      sensoryIntensity = Math.min(1, molarity / 6);
      summary = isAr
        ? `التركيز المولاري ${molarity.toFixed(2)} مولار، والحالة ${state}.`
        : `Molarity is ${molarity.toFixed(2)} molar, state is ${state}.`;
      break;
    }

    case 'ohm': {
      // Pure Ohm's Law at constant temperature: I = V / R, P = V * I
      const rVal = Math.max(0.5, v2);
      const current = v1 / rVal;
      const power = v1 * current;
      yVal = current;
      yLabelAr = 'شدة التيار (A)';
      yLabelEn = 'Current (A)';
      yUnit = 'A';
      milestone = current > 2.5;
      out = `${current.toFixed(2)} A (${power.toFixed(1)} W)`;
      state = milestone
        ? (isAr ? 'تيار مرتفع' : 'High Current')
        : (current > 0.8 ? (isAr ? 'تيار معتدل' : 'Moderate') : (isAr ? 'تيار ضعيف' : 'Low Current'));
      stateTone = milestone ? 'warn' : (current > 0.8 ? 'optimal' : 'info');
      freq = Math.round(200 + Math.min(700, current * 110));
      sensoryType = 'hum';
      sensoryIntensity = Math.min(1, current / 4);
      summary = isAr
        ? `شدة التيار ${current.toFixed(2)} أمبير، والقدرة ${power.toFixed(1)} واط.`
        : `Current is ${current.toFixed(2)} amps, power is ${power.toFixed(1)} watts.`;
      break;
    }

    case 'force': {
      const frictionForce = Math.max(0, v3) * Math.max(0.1, v2) * 9.81;
      const netF = Math.max(0, v1 - frictionForce);
      const acc = netF / Math.max(0.1, v2);
      yVal = acc;
      yLabelAr = 'التسارع (m/s²)';
      yLabelEn = 'Acceleration (m/s²)';
      yUnit = 'm/s²';
      milestone = acc > 5;
      out = `a = ${acc.toFixed(2)} m/s²`;
      state = acc === 0
        ? (isAr ? 'ساكن' : 'At Rest')
        : (milestone ? (isAr ? 'تسارع عالٍ' : 'High Acceleration') : (isAr ? 'تسارع منتظم' : 'Steady Motion'));
      stateTone = milestone ? 'warn' : (acc > 0 ? 'optimal' : 'info');
      freq = Math.round(180 + Math.min(650, acc * 45));
      sensoryType = 'hum';
      sensoryIntensity = Math.min(1, acc / 10);
      summary = isAr
        ? `التسارع ${acc.toFixed(2)} متر لكل ثانية مربعة.`
        : `Acceleration is ${acc.toFixed(2)} meters per second squared.`;
      break;
    }

    case 'photo': {
      const tempFactor = Math.exp(-Math.pow(v3 - 28, 2) / 260);
      const rateRaw = 105 * (v1 / (v1 + 35)) * (v2 / (v2 + 250)) * tempFactor;
      const rate = Math.round(rateRaw);
      yVal = rateRaw;
      yLabelAr = 'معدل O₂ (فقاعة/د)';
      yLabelEn = 'O₂ Rate (/min)';
      yUnit = 'O₂/min';
      milestone = rate > 50;
      out = `${rate} O₂/min`;
      state = milestone
        ? (isAr ? 'إنتاج مرتفع' : 'High Output')
        : (rate > 25 ? (isAr ? 'إنتاج متوسط' : 'Moderate') : (isAr ? 'إنتاج منخفض' : 'Low Output'));
      stateTone = milestone ? 'optimal' : (rate > 25 ? 'info' : 'warn');
      freq = Math.round(240 + rate * 5);
      sensoryType = 'bubble';
      sensoryIntensity = Math.min(1, rate / 80);
      summary = isAr
        ? `معدل إنتاج الأكسجين ${rate} فقاعة في الدقيقة.`
        : `Oxygen production rate is ${rate} bubbles per minute.`;
      break;
    }

    case 'mitosis': {
      // Logistic cell proliferation curve vs. cell cycle time (h) and nutrient availability (%)
      const k = 100 * (v2 / 100);
      const popRaw = 5 + (k - 5) / (1 + Math.exp(-0.36 * (v1 - 12)));
      const rate = Math.round(popRaw);
      yVal = popRaw;
      yLabelAr = 'مؤشر التضاعف الخلوي (%)';
      yLabelEn = 'Cell Proliferation (%)';
      yUnit = '%';
      milestone = rate > 75;
      out = `${rate}%`;
      state = v1 < 6
        ? (isAr ? 'الطور البيني (تحضير DNA)' : 'Interphase (DNA Prep)')
        : (rate > 75 ? (isAr ? 'تضاعف خلوي مكتمل ✓' : 'Full Proliferation ✓') : (isAr ? 'طور الانقسام المتساوي 🔬' : 'Active Mitosis 🔬'));
      stateTone = rate > 75 ? 'optimal' : 'info';
      freq = Math.round(220 + rate * 4.5);
      sensoryType = 'bubble';
      sensoryIntensity = Math.min(1, rate / 100);
      summary = isAr
        ? `مؤشر التضاعف الخلوي ${rate} بالمئة، والحالة ${state}.`
        : `Cell proliferation index is ${rate} percent, phase is ${state}.`;
      break;
    }

    case 'plates': {
      const velBonus = (v3 - 5) * 0.08;
      const mag = Math.min(9.0, Math.max(1.5, 2.2 + (v1 / 17) - (v2 / 90) + velBonus));
      yVal = mag;
      yLabelAr = 'قوة الزلزال (Mw)';
      yLabelEn = 'Magnitude (Mw)';
      yUnit = 'Mw';
      milestone = mag >= 6.5;
      out = `${mag.toFixed(1)} Mw`;
      state = milestone
        ? (isAr ? 'زلزال قوي' : 'Strong Quake')
        : (mag >= 4.5 ? (isAr ? 'هزة متوسطة' : 'Moderate') : (isAr ? 'اهتزاز خفيف' : 'Minor'));
      stateTone = milestone ? 'warn' : (mag >= 4.5 ? 'acid' : 'optimal');
      freq = Math.round(120 + mag * 55);
      sensoryType = 'seismic';
      sensoryIntensity = Math.min(1, (mag - 1.5) / 7.5);
      summary = isAr
        ? `قوة الهزة التكتونية ${mag.toFixed(1)} درجة بمقياس العزم.`
        : `Seismic magnitude is ${mag.toFixed(1)}.`;
      break;
    }

    case 'orbit': {
      const speed = 29.78 * Math.sqrt(Math.max(0.01, v1) / Math.max(0.01, v2));
      const period = Math.sqrt(Math.pow(Math.max(0.01, v2), 3) / Math.max(0.01, v1));
      yVal = speed;
      yLabelAr = 'السرعة المدارية (km/s)';
      yLabelEn = 'Orbital Speed (km/s)';
      yUnit = 'km/s';
      out = `${speed.toFixed(1)} km/s`;
      state = isAr ? `الدورة: ${period.toFixed(2)} سنة` : `Period: ${period.toFixed(2)} yr`;
      freq = Math.round(180 + Math.min(600, speed * 9));
      sensoryType = 'hum';
      sensoryIntensity = Math.min(1, speed / 60);
      summary = isAr
        ? `السرعة المدارية ${speed.toFixed(1)} كيلومتر في الثانية، والزمن الدوري ${period.toFixed(2)} سنة.`
        : `Orbital speed is ${speed.toFixed(1)} km/s, orbital period is ${period.toFixed(2)} years.`;
      break;
    }

    case 'mol_shape': {
      const totalRaw = v1 + v2;
      const total = Math.round(totalRaw);
      yVal = totalRaw;
      yLabelAr = 'الرقم الإستيري (SN)';
      yLabelEn = 'Steric Number (SN)';
      yUnit = 'SN';
      const shapesAr = {
        1: 'ثنائي الذرة خطي (180°)',
        2: 'خطي (180°)',
        3: v2 === 0 ? 'مثلث مستوٍ (120°)' : 'منحنٍ (118°)',
        4: v2 === 0 ? 'رباعي الأوجه (109.5°)' : (v2 === 1 ? 'هرمي ثلاثي (107°)' : 'منحنٍ (104.5°)'),
        5: 'ثنائي الهرم المثلثي',
        6: 'ثماني الأوجه (90°)'
      };
      const shapesEn = {
        1: 'Diatomic Linear (180°)',
        2: 'Linear (180°)',
        3: v2 === 0 ? 'Trigonal Planar (120°)' : 'Bent (118°)',
        4: v2 === 0 ? 'Tetrahedral (109.5°)' : (v2 === 1 ? 'Trigonal Pyramidal (107°)' : 'Bent (104.5°)'),
        5: 'Trigonal Bipyramidal',
        6: 'Octahedral (90°)'
      };
      out = `SN = ${total}`;
      state = (isAr ? shapesAr[total] : shapesEn[total]) || (isAr ? 'هندسة معقدة' : 'Complex Geometry');
      milestone = total === 4;
      freq = Math.round(220 + total * 65);
      break;
    }

    case 'mol_polar': {
      const muRaw = v1 * Math.abs(Math.cos((v2 * Math.PI) / 360));
      yVal = muRaw;
      yLabelAr = 'العزم القطبي (D)';
      yLabelEn = 'Dipole Moment (D)';
      yUnit = 'D';
      const mu = muRaw.toFixed(2);
      out = `μ = ${mu} D`;
      state = v1 < 0.4
        ? (isAr ? 'غير قطبي' : 'Nonpolar')
        : (v1 < 1.7 ? (isAr ? 'تساهمي قطبي 🎯' : 'Polar Covalent 🎯') : (isAr ? 'أيوني' : 'Ionic'));
      milestone = v1 >= 1.7;
      freq = Math.round(220 + v1 * 140);
      break;
    }

    case 'mol_bond': {
      const totalERaw = v1 * v2;
      yVal = totalERaw;
      yLabelAr = 'طاقة الرابطة (kJ/mol)';
      yLabelEn = 'Bond Energy (kJ/mol)';
      yUnit = 'kJ/mol';
      const totalE = Math.round(totalERaw);
      out = `${totalE} kJ/mol`;
      state = v2 > 600
        ? (isAr ? 'رابطة ثلاثية/قوية' : 'Strong / Triple Bond')
        : (isAr ? 'رابطة مستقرة 🎯' : 'Stable Bond 🎯');
      milestone = v2 > 700;
      freq = Math.round(200 + v2 * 0.5);
      break;
    }

    case 'atom': {
      const aRaw = v1 + v2;
      yVal = aRaw;
      yLabelAr = 'العدد الكتلي (A)';
      yLabelEn = 'Mass Number (A)';
      yUnit = 'A';
      const A = Math.round(aRaw);
      const stable = Math.abs(v2 - v1) <= Math.max(2, v1 * 0.25);
      out = `A = ${A} (Z=${Math.round(v1)})`;
      state = stable
        ? (isAr ? 'نواة مستقرة 🎯' : 'Stable Nucleus 🎯')
        : (isAr ? 'نظير مشع' : 'Radioactive Isotope');
      milestone = stable;
      freq = Math.round(220 + v1 * 22);
      break;
    }

    case 'stoich': {
      const yieldRaw = Math.min(v1, v2);
      yVal = yieldRaw;
      yLabelAr = 'الناتج المولي (mol)';
      yLabelEn = 'Molar Yield (mol)';
      yUnit = 'mol';
      const yieldM = yieldRaw.toFixed(1);
      const excessVal = Math.abs(v1 - v2);
      const excess = excessVal.toFixed(1);
      out = `${yieldM} mol`;
      state = excessVal === 0
        ? (isAr ? 'تفاعل متكافئ 🎯' : 'Balanced 🎯')
        : (isAr ? `فائض ${excess} mol` : `Excess ${excess} mol`);
      milestone = excessVal === 0;
      freq = Math.round(220 + parseFloat(yieldM) * 45);
      break;
    }

    case 'equilib': {
      const kcRaw = v2 * (1 + v1 / 100);
      yVal = kcRaw;
      yLabelAr = 'ثابت الاتزان (Kc)';
      yLabelEn = 'Equilibrium (Kc)';
      yUnit = 'Kc';
      const kc = kcRaw.toFixed(2);
      out = `Kc = ${kc}`;
      state = v1 > 70
        ? (isAr ? 'إزاحة للنواتج →' : 'Shift to Products →')
        : (isAr ? 'اتزان ديناميكي ⚖️' : 'Dynamic Equilibrium ⚖️');
      milestone = v1 > 80;
      freq = Math.round(200 + v1 * 3.8);
      break;
    }

    case 'kinetics': {
      const rateVal = v1 * Math.pow(1.04, v2 - 20);
      yVal = rateVal;
      yLabelAr = 'سرعة التفاعل (M/s)';
      yLabelEn = 'Reaction Rate (M/s)';
      yUnit = 'M/s';
      const rate = rateVal.toFixed(2);
      out = `${rate} M/s`;
      state = rateVal > 10
        ? (isAr ? 'تفاعل سريع جداً' : 'Very Fast')
        : (isAr ? 'سرعة منتظمة' : 'Steady Rate');
      milestone = rateVal > 10;
      freq = Math.round(200 + Math.min(550, rateVal * 28));
      break;
    }

    case 'states': {
      // Exact thermodynamic water heating curve starting at -30°C with flat 0°C & 100°C plateaus
      const m = Math.max(25, v2 || 100); // grams
      const qJ = Math.max(0, v1) * 1000; // Joules
      const qMeltStart = m * 2.09 * 30;                 // -30°C -> 0°C ice
      const qMeltEnd   = qMeltStart + m * 334;          // 0°C melting plateau
      const qBoilStart = qMeltEnd + m * 4.18 * 100;     // 0°C -> 100°C liquid
      const qBoilEnd   = qBoilStart + m * 2260;         // 100°C boiling plateau
      let tempC = -30;
      if (qJ <= qMeltStart) {
        tempC = -30 + qJ / (m * 2.09);
        state = isAr ? 'حالة صلبة (جليد) 🧊' : 'Solid Ice 🧊';
      } else if (qJ <= qMeltEnd) {
        tempC = 0.0;
        state = isAr ? 'انصهار (صلب + سائل) 🧊💧' : 'Melting Plateau (0°C) 🧊💧';
        milestone = true;
      } else if (qJ <= qBoilStart) {
        tempC = (qJ - qMeltEnd) / (m * 4.18);
        state = isAr ? 'حالة سائلة (ماء) 💧' : 'Liquid Water 💧';
      } else if (qJ <= qBoilEnd) {
        tempC = 100.0;
        state = isAr ? 'غليان (سائل + بخار) 💨' : 'Boiling Plateau (100°C) 💨';
        milestone = true;
      } else {
        tempC = 100 + (qJ - qBoilEnd) / (m * 2.01);
        state = isAr ? 'حالة غازية (بخار محمص) 💨' : 'Superheated Steam 💨';
      }
      yVal = tempC;
      yLabelAr = 'درجة الحرارة (°C)';
      yLabelEn = 'Temperature (°C)';
      yUnit = '°C';
      out = `${tempC.toFixed(1)} °C`;
      freq = Math.round(180 + Math.max(0, Math.min(1, (tempC + 30) / 180)) * 520);
      break;
    }

    case 'gas': {
      const P = (0.0821 * v1) / Math.max(0.1, v2);
      yVal = P;
      yLabelAr = 'الضغط الغازي (atm)';
      yLabelEn = 'Gas Pressure (atm)';
      yUnit = 'atm';
      out = `${P.toFixed(2)} atm`;
      state = P > 15
        ? (isAr ? 'ضغط مرتفع' : 'High Pressure')
        : (isAr ? 'ضغط معتدل' : 'Moderate Pressure');
      milestone = P > 15;
      freq = Math.round(180 + Math.min(600, P * 25));
      break;
    }

    case 'density': {
      const dVal = v1 / Math.max(0.1, v2);
      yVal = dVal;
      yLabelAr = 'الكثافة (g/cm³)';
      yLabelEn = 'Density (g/cm³)';
      yUnit = 'g/cm³';
      const d = dVal.toFixed(2);
      out = `${d} g/cm³`;
      state = dVal < 1
        ? (isAr ? 'يطفو في الماء 🛟' : 'Floats in Water 🛟')
        : (Math.abs(dVal - 1) < 0.05 ? (isAr ? 'معلّق' : 'Suspended') : (isAr ? 'يغوص في الماء ⬇️' : 'Sinks in Water ⬇️'));
      milestone = dVal < 1;
      freq = Math.round(200 + Math.min(550, dVal * 90));
      break;
    }

    case 'thermo': {
      const qVal = (v1 * 4.18 * v2) / 1000;
      yVal = qVal;
      yLabelAr = 'الطاقة الحرارية (kJ)';
      yLabelEn = 'Heat Energy (kJ)';
      yUnit = 'kJ';
      const Q = qVal.toFixed(2);
      out = `${Q} kJ`;
      state = qVal > 25
        ? (isAr ? 'طاقة حرارية عالية 🔥' : 'High Heat Energy 🔥')
        : (isAr ? 'انتقال حراري منتظم' : 'Steady Heat Transfer');
      milestone = qVal > 25;
      freq = Math.round(200 + Math.min(550, qVal * 12));
      break;
    }

    case 'ph_scale': {
      // Exact logarithmic dilution of 100 mL initial solution (pH0 = v2) with v1 mL water
      const ph0 = Math.max(1, Math.min(13, v2 || 2));
      const dilFactor = 100 / (100 + Math.max(0, v1));
      let phNow = 7.0;
      if (ph0 < 7) {
        const hConc = Math.pow(10, -ph0) * dilFactor + 1e-7;
        phNow = -Math.log10(hConc);
      } else if (ph0 > 7) {
        const ohConc = Math.pow(10, -(14 - ph0)) * dilFactor + 1e-7;
        phNow = 14 + Math.log10(ohConc);
      }
      yVal = phNow;
      yLabelAr = 'الرقم الهيدروجيني (pH)';
      yLabelEn = 'pH';
      yUnit = 'pH';
      out = `pH = ${phNow.toFixed(2)}`;
      state = phNow < 6.7
        ? (isAr ? 'محلول حمضي' : 'Acidic')
        : (phNow <= 7.3 ? (isAr ? 'متعادل 🎯' : 'Neutral 🎯') : (isAr ? 'محلول قاعدي' : 'Basic'));
      milestone = phNow >= 6.7 && phNow <= 7.3;
      freq = Math.round(220 + phNow * 42);
      sensoryType = milestone ? 'chime' : 'drop';
      break;
    }

    case 'spectro': {
      const aVal = v2 * 0.035;
      yVal = aVal;
      yLabelAr = 'الامتصاص الضوئي (A)';
      yLabelEn = 'Absorbance (A)';
      yUnit = 'A';
      out = `A = ${aVal.toFixed(2)}`;
      state = aVal > 1.2
        ? (isAr ? 'امتصاص عالٍ' : 'High Absorbance')
        : (isAr ? 'طيف واضح 🎯' : 'Clear Spectrum 🎯');
      milestone = aVal > 1.2;
      freq = Math.round(200 + ((v1 - 380) / 370) * 520);
      break;
    }

    case 'separation': {
      const rfVal = Math.min(0.95, 0.15 + 0.78 * (v2 / 100));
      const dSpot = v1 * rfVal;
      yVal = dSpot;
      yLabelAr = 'مسافة الصبغة (cm)';
      yLabelEn = 'Pigment Distance (cm)';
      yUnit = 'cm';
      out = `d = ${dSpot.toFixed(2)} cm (Rf=${rfVal.toFixed(2)})`;
      state = v1 >= 7
        ? (isAr ? 'فصل كروماتوغرافي واضح 🌈' : 'Clear Separation 🌈')
        : (isAr ? 'بداية صعود المذيب' : 'Solvent Rising');
      milestone = v1 >= 7;
      freq = Math.round(200 + rfVal * 450);
      break;
    }

    case 'electrochem': {
      const E = Math.max(0.1, v2 + 0.059 * Math.log10(Math.max(0.01, v1)));
      yVal = E;
      yLabelAr = 'جهد الخلية (V)';
      yLabelEn = 'Cell EMF (V)';
      yUnit = 'V';
      out = `${E.toFixed(2)} V`;
      state = E > 1.5
        ? (isAr ? 'جهد خلية عالٍ 🔋' : 'High Cell EMF 🔋')
        : (isAr ? 'تفاعل تلقائي' : 'Spontaneous');
      milestone = E > 1.5;
      freq = Math.round(220 + E * 150);
      sensoryType = 'hum';
      break;
    }

    case 'flame': {
      // Exact atomic emission wavelengths (nm) & photon energies E = 1239.84 / lambda (eV)
      const ions = [
        null,
        { ar: 'ليثيوم Li⁺ (أحمر قرمزي)', en: 'Lithium Li⁺ (Crimson)', nm: 670.8 },
        { ar: 'صوديوم Na⁺ (أصفر ذهبي)', en: 'Sodium Na⁺ (Golden Yellow)', nm: 589.0 },
        { ar: 'بوتاسيوم K⁺ (بنفسجي فاتح)', en: 'Potassium K⁺ (Lilac)', nm: 404.4 },
        { ar: 'نحاس Cu²⁺ (أخضر مزرق)', en: 'Copper Cu²⁺ (Blue-Green)', nm: 515.3 },
        { ar: 'باريوم Ba²⁺ (أخضر مصفر)', en: 'Barium Ba²⁺ (Yellow-Green)', nm: 524.2 },
        { ar: 'سترونتيوم Sr²⁺ (أحمر ساطع)', en: 'Strontium Sr²⁺ (Scarlet Red)', nm: 650.4 }
      ];
      const idx = Math.min(6, Math.max(1, Math.round(v1)));
      const ion = ions[idx] || ions[2];
      const eEv = 1239.84 / ion.nm;
      yVal = ion.nm;
      yLabelAr = 'الطول الموجي λ (nm)';
      yLabelEn = 'Wavelength λ (nm)';
      yUnit = 'nm';
      out = `λ = ${ion.nm.toFixed(1)} nm (${eEv.toFixed(2)} eV)`;
      state = isAr ? ion.ar : ion.en;
      milestone = v2 >= 0.8;
      freq = Math.round(240 + ((700 - ion.nm) / 320) * 480);
      summary = isAr
        ? `أيون ${ion.ar}، الطول الموجي للانبعاث ${ion.nm.toFixed(1)} نانومتر، وطاقة الفوتون ${eEv.toFixed(2)} إلكترون فولت.`
        : `${ion.en}, emission wavelength ${ion.nm.toFixed(1)} nanometers, photon energy ${eEv.toFixed(2)} eV.`;
      break;
    }

    case 'radicals': {
      const vc = Math.max(0, v1) * Math.max(0.05, v2);
      const ySmooth = 100 * (vc / (vc + 4));
      const y = Math.round(ySmooth);
      yVal = ySmooth;
      yLabelAr = 'نسبة الترسيب والكشف (%)';
      yLabelEn = 'Precipitate / Detection (%)';
      yUnit = '%';
      out = `${y}%`;
      state = y > 70
        ? (isAr ? 'ترسيب / كشف مؤكد 🎯' : 'Confirmed Precipitate 🎯')
        : (y > 25 ? (isAr ? 'بداية تشكّل الراسب' : 'Precipitate Forming') : (isAr ? 'إضافة أولية' : 'Initial Drop'));
      milestone = y > 70;
      freq = Math.round(210 + y * 5);
      sensoryType = milestone ? 'chime' : 'drop';
      break;
    }

    case 'organic': {
      const ySmooth = 100 * (1 - Math.exp(-0.045 * Math.max(0.05, v1) * Math.max(1, v2)));
      const y = Math.round(ySmooth);
      yVal = ySmooth;
      yLabelAr = 'نسبة التحوّل العضوي (%)';
      yLabelEn = 'Organic Conversion (%)';
      yUnit = '%';
      out = `${y}%`;
      state = y > 75
        ? (isAr ? 'تحوّل عضوي عالٍ 🎯' : 'High Conversion 🎯')
        : (isAr ? 'تفاعل عضوي جارٍ' : 'Reaction Proceeding');
      milestone = y > 75;
      freq = Math.round(210 + y * 5);
      sensoryType = milestone ? 'chime' : 'drop';
      break;
    }

    case 'safety': {
      out = `${v2}% PPE`;
      state = v2 >= 80
        ? (isAr ? 'بيئة مختبر آمنة ✅' : 'Safe Lab ✅')
        : (isAr ? 'تحذير سلامة ⚠️' : 'Safety Alert ⚠️');
      milestone = v2 < 60;
      freq = v2 >= 80 ? 440 : 220;
      break;
    }

    case 'projectile': {
      const rVal = (v1 * v1 * Math.sin((2 * v2 * Math.PI) / 180)) / 9.81;
      yVal = rVal;
      yLabelAr = 'المدى الأفقي (m)';
      yLabelEn = 'Horizontal Range (m)';
      yUnit = 'm';
      out = `R = ${rVal.toFixed(1)} m`;
      state = v2 === 45
        ? (isAr ? 'أقصى مدى أفقي 🎯' : 'Max Range 🎯')
        : (isAr ? 'مسار قطع مكافئ' : 'Parabolic Path');
      milestone = v2 === 45;
      freq = Math.round(200 + Math.min(550, rVal * 2));
      break;
    }

    case 'pendulum': {
      const tVal = 2 * Math.PI * Math.sqrt(Math.max(0.05, v1) / Math.max(0.1, v2));
      yVal = tVal;
      yLabelAr = 'الزمن الدوري (s)';
      yLabelEn = 'Period (s)';
      yUnit = 's';
      out = `T = ${tVal.toFixed(2)} s`;
      state = tVal < 1.5
        ? (isAr ? 'تذبذب سريع' : 'Fast Swing')
        : (isAr ? 'تذبذب منتظم 🕰️' : 'Steady Swing 🕰️');
      milestone = tVal < 1.5;
      freq = Math.round(600 / Math.max(0.8, tVal));
      break;
    }

    case 'hooke': {
      const fVal = v1 * v2;
      yVal = fVal;
      yLabelAr = 'قوة النابض (N)';
      yLabelEn = 'Spring Force (N)';
      yUnit = 'N';
      out = `F = ${fVal.toFixed(1)} N`;
      state = fVal > 80
        ? (isAr ? 'شدّ عالٍ للنابض' : 'High Tension')
        : (isAr ? 'مرونة خطية 🌀' : 'Linear Elasticity 🌀');
      milestone = fVal > 80;
      freq = Math.round(180 + Math.min(550, fVal * 3.5));
      break;
    }

    case 'forces_motion': {
      const fNet = v1 - v2;
      const acc = fNet / 50;
      yVal = Math.abs(fNet);
      yLabelAr = 'القوة المحصلة (N)';
      yLabelEn = 'Net Force (N)';
      yUnit = 'N';
      out = `F_net = ${Math.abs(fNet)} N (${acc.toFixed(2)} m/s²)`;
      state = fNet === 0
        ? (isAr ? 'اتزان القوى (ساكن) ⚖️' : 'Balanced (At Rest) ⚖️')
        : (fNet > 0 ? (isAr ? 'حركة لليمين →' : 'Moving Right →') : (isAr ? '← حركة لليسار' : '← Moving Left'));
      milestone = fNet === 0;
      freq = Math.round(220 + Math.min(520, Math.abs(fNet) * 2.2));
      sensoryType = fNet === 0 ? 'chime' : 'hum';
      sensoryIntensity = Math.min(1, Math.abs(fNet) / 250);
      break;
    }

    case 'friction': {
      const fVal = v2 * 98;
      yVal = Math.max(0, v1 - fVal);
      yLabelAr = 'القوة الصافية (N)';
      yLabelEn = 'Net Force (N)';
      yUnit = 'N';
      out = `f = ${fVal.toFixed(1)} N`;
      state = v1 > fVal
        ? (isAr ? 'الجسم يتحرك ➡️' : 'Object Moving ➡️')
        : (isAr ? 'ساكن (احتكاك سكوني)' : 'Static Rest');
      milestone = v1 > fVal;
      freq = Math.round(200 + (v1 > fVal ? 300 : 80));
      break;
    }

    case 'collision': {
      const pVal = v1 * 5 + v2 * 2;
      yVal = pVal;
      yLabelAr = 'الزخم الخطي (kg·m/s)';
      yLabelEn = 'Momentum (kg·m/s)';
      yUnit = 'kg·m/s';
      out = `p = ${pVal.toFixed(1)} kg·m/s`;
      state = pVal > 80
        ? (isAr ? 'تصادم عالي الطاقة 💥' : 'High-Energy Impact 💥')
        : (isAr ? 'زخم محفوظ' : 'Momentum Conserved');
      milestone = pVal > 80;
      freq = Math.round(180 + Math.min(550, pVal * 4));
      break;
    }

    case 'torque': {
      const tauVal = v1 * v2;
      yVal = tauVal;
      yLabelAr = 'عزم الدوران (N·m)';
      yLabelEn = 'Torque (N·m)';
      yUnit = 'N·m';
      out = `τ = ${tauVal.toFixed(1)} N·m`;
      state = tauVal > 120
        ? (isAr ? 'عزم دوران قوي' : 'Strong Torque')
        : (isAr ? 'اتزان دوراني ⚖️' : 'Rotational Balance ⚖️');
      milestone = tauVal > 120;
      freq = Math.round(190 + Math.min(550, tauVal * 2));
      break;
    }

    case 'energy': {
      const peVal = v2 * 9.81 * v1;
      yVal = peVal;
      yLabelAr = 'طاقة الوضع (J)';
      yLabelEn = 'Potential Energy (J)';
      yUnit = 'J';
      out = `E = ${peVal.toFixed(0)} J`;
      state = v1 > 12
        ? (isAr ? 'طاقة وضع عالية' : 'High Potential Energy')
        : (isAr ? 'تحول لطاقة حركية ⚡' : 'Kinetic Conversion ⚡');
      milestone = v1 > 15;
      freq = Math.round(200 + v1 * 22);
      break;
    }

    case 'gravity': {
      const fVal = (6.67 * v1 * v1) / Math.max(0.1, v2 * v2);
      yVal = fVal;
      yLabelAr = 'قوة الجاذبية (μN)';
      yLabelEn = 'Gravity Force (μN)';
      yUnit = 'μN';
      out = `F = ${fVal.toFixed(1)} μN`;
      state = v2 < 4
        ? (isAr ? 'تجاذب قوي جداً' : 'Strong Attraction')
        : (isAr ? 'جذب متبادل' : 'Mutual Gravity');
      milestone = v2 < 4;
      freq = Math.round(200 + Math.min(550, fVal * 0.5));
      break;
    }

    case 'fluid': {
      const pVal = (v1 * 9.81 * v2) / 1000;
      yVal = pVal;
      yLabelAr = 'ضغط المائع (kPa)';
      yLabelEn = 'Fluid Pressure (kPa)';
      yUnit = 'kPa';
      out = `${pVal.toFixed(1)} kPa`;
      state = pVal > 250
        ? (isAr ? 'ضغط مائع عالٍ 💧' : 'High Pressure 💧')
        : (isAr ? 'توازن هيدروستاتيكي' : 'Hydrostatic Balance');
      milestone = pVal > 250;
      freq = Math.round(160 + Math.min(550, pVal * 1.4));
      break;
    }

    case 'coulomb': {
      const fVal = (8.99 * v1 * v1) / Math.max(0.1, v2 * v2);
      yVal = fVal;
      yLabelAr = 'القوة الكهربائية (N)';
      yLabelEn = 'Electric Force (N)';
      yUnit = 'N';
      out = `F = ${fVal.toFixed(2)} N`;
      state = fVal > 10
        ? (isAr ? 'قوة كهروستاتيكية قوية ⚡' : 'Strong Force ⚡')
        : (isAr ? 'مجال كهربائي مستقر' : 'Steady E-Field');
      milestone = fVal > 10;
      freq = Math.round(200 + Math.min(550, fVal * 20));
      sensoryType = 'hum';
      break;
    }

    case 'capacitor': {
      const eVal = (0.5 * v1 * v2 * v2) / 1000;
      yVal = eVal;
      yLabelAr = 'الطاقة المخزنة (mJ)';
      yLabelEn = 'Stored Energy (mJ)';
      yUnit = 'mJ';
      out = `E = ${eVal.toFixed(2)} mJ`;
      state = eVal > 50
        ? (isAr ? 'شحن كامل 🔌' : 'Fully Charged 🔌')
        : (isAr ? 'جاري الشحن' : 'Charging');
      milestone = eVal > 50;
      freq = Math.round(200 + Math.min(550, eVal * 4));
      sensoryType = 'hum';
      sensoryIntensity = Math.min(1, eVal / 100);
      break;
    }

    case 'magnetism': {
      const bVal = (0.04 * v1 * v2) / 10;
      yVal = bVal;
      yLabelAr = 'شدة المجال (mT)';
      yLabelEn = 'Magnetic Field (mT)';
      yUnit = 'mT';
      out = `${bVal.toFixed(2)} mT`;
      state = bVal > 30
        ? (isAr ? 'فيض مغناطيسي قوي 🧲' : 'Strong Flux 🧲')
        : (isAr ? 'حث مستقر' : 'Steady Induction');
      milestone = bVal > 30;
      freq = Math.round(180 + Math.min(550, bVal * 10));
      sensoryType = 'hum';
      break;
    }

    case 'sound': {
      const v = 331 + 0.6 * v2;
      const lam = v / Math.max(1, v1);
      yVal = lam;
      yLabelAr = 'الطول الموجي (m)';
      yLabelEn = 'Wavelength (m)';
      yUnit = 'm';
      out = `λ = ${lam.toFixed(2)} m`;
      state = `${v.toFixed(1)} m/s`;
      milestone = v1 === 440;
      freq = Math.round(Math.min(900, Math.max(100, v1)));
      break;
    }

    case 'optics': {
      const sin2 = Math.sin((v1 * Math.PI) / 180) / Math.max(1.0, v2);
      const th2 = (Math.asin(Math.min(1, Math.max(-1, sin2))) * 180) / Math.PI;
      yVal = th2;
      yLabelAr = 'زاوية الانكسار (°)';
      yLabelEn = 'Refraction Angle (°)';
      yUnit = '°';
      out = `θ₂ = ${th2.toFixed(1)}°`;
      state = v2 > 1.8
        ? (isAr ? 'انكسار شديد 🔦' : 'Strong Refraction 🔦')
        : (isAr ? 'انكسار ضوئي' : 'Light Refraction');
      milestone = v2 > 2.0;
      freq = Math.round(220 + v1 * 5);
      break;
    }

    case 'waves': {
      const lam = 340 / Math.max(0.5, v1);
      yVal = lam;
      yLabelAr = 'الطول الموجي (m)';
      yLabelEn = 'Wavelength (m)';
      yUnit = 'm';
      out = `λ = ${lam.toFixed(1)} m`;
      state = v1 > 14
        ? (isAr ? 'تردد عالٍ 🌊' : 'High Freq 🌊')
        : (isAr ? 'موجة منتظمة' : 'Regular Wave');
      milestone = v1 > 14;
      freq = Math.round(180 + v1 * 32);
      break;
    }

    case 'quantum': {
      const keVal = Math.max(0, v1 - v2);
      yVal = keVal;
      yLabelAr = 'طاقة الحركة (eV)';
      yLabelEn = 'Kinetic Energy (eV)';
      yUnit = 'eV';
      out = `KE = ${keVal.toFixed(1)} eV`;
      state = keVal > 0
        ? (isAr ? 'انبعاث إلكتروني / كمي ☢️' : 'Quantum Emission ☢️')
        : (isAr ? 'دون عتبة التردد' : 'Below Threshold');
      milestone = keVal > 30;
      freq = Math.round(240 + Math.min(550, keVal * 6));
      break;
    }

    case 'pcr': {
      const copies = v1 <= 20 ? Math.pow(2, Math.round(v1)).toLocaleString() : `2^${Math.round(v1)}`;
      yVal = v1;
      yLabelAr = 'تضاعف DNA (دورات)';
      yLabelEn = 'DNA Amplification (cycles)';
      yUnit = 'cycles';
      out = `${copies}x`;
      state = v2 >= 90
        ? (isAr ? 'تمسخ DNA' : 'Denaturation')
        : (v2 >= 68 ? (isAr ? 'استطالة السلسلة 🧬' : 'Extension 🧬') : (isAr ? 'ارتباط البادئات' : 'Annealing'));
      milestone = v1 >= 25;
      freq = Math.round(200 + ratio * 480);
      break;
    }

    case 'gel': {
      const distVal = (v1 / 10) / Math.max(0.1, v2);
      yVal = distVal;
      yLabelAr = 'مسافة الهجرة (cm)';
      yLabelEn = 'Migration Distance (cm)';
      yUnit = 'cm';
      out = `${distVal.toFixed(1)} cm`;
      state = distVal > 10
        ? (isAr ? 'فصل واضح للقطع 🧬' : 'Clear Banding 🧬')
        : (isAr ? 'هجرة بطيئة' : 'Slow Migration');
      milestone = distVal > 10;
      freq = Math.round(220 + v1 * 3);
      break;
    }

    case 'genetics': {
      const domRaw = (v1 * v1 + 2 * v1 * (1 - v1)) * 100;
      const dom = Math.round(domRaw);
      yVal = domRaw;
      yLabelAr = 'نسبة الصفة السائدة (%)';
      yLabelEn = 'Dominant Ratio (%)';
      yUnit = '%';
      out = isAr ? `${dom}% سائد` : `${dom}% Dominant`;
      state = isAr ? `متنحي: ${100 - dom}%` : `Recessive: ${100 - dom}%`;
      milestone = dom >= 75;
      freq = Math.round(220 + dom * 4.5);
      break;
    }

    case 'osmosis': {
      yVal = Math.max(10, 100 - v1 * 4.5);
      yLabelAr = 'امتلاء الخلية (%)';
      yLabelEn = 'Cell Turgidity (%)';
      yUnit = '%';
      out = `${v1}%`;
      state = v1 < 5
        ? (isAr ? 'انتفاخ الخلية (مخفف)' : 'Turgid (Hypotonic)')
        : (v1 === 5 ? (isAr ? 'متعادل التركيز 🎯' : 'Isotonic 🎯') : (isAr ? 'انكماش الخلية (مركز)' : 'Plasmolysis (Hypertonic)'));
      milestone = v1 === 5;
      freq = Math.round(220 + v1 * 24);
      sensoryType = 'bubble';
      break;
    }

    case 'enzyme': {
      const tf = v1 > 50 ? 0.1 : Math.exp(-Math.pow(v1 - 37, 2) / 140);
      const phFactor = Math.exp(-Math.pow((Number.isFinite(v3) ? v3 : 7) - 7, 2) / 5.5);
      const actRaw = tf * phFactor * (v2 / (v2 + 25)) * 100;
      const act = Math.round(actRaw);
      yVal = actRaw;
      yLabelAr = 'نشاط الإنزيم (%)';
      yLabelEn = 'Enzyme Activity (%)';
      yUnit = '%';
      out = `${act}%`;
      state = v1 > 50
        ? (isAr ? 'تلف الإنزيم حرارياً' : 'Enzyme Denatured')
        : (act > 60 ? (isAr ? 'نشاط إنزيمي مثالي ⚙️' : 'Optimal Activity ⚙️') : (isAr ? 'نشاط منخفض' : 'Low Activity'));
      stateTone = v1 > 50 ? 'warn' : (act > 60 ? 'optimal' : 'info');
      milestone = act > 60 || v1 > 50;
      freq = Math.round(200 + act * 5);
      sensoryType = 'bubble';
      break;
    }

    case 'neuron': {
      // Exact All-or-None Action Potential Waveform Vm(t) in mV (t in ms, stimulus in %)
      const t = Math.max(0, v1);
      const fired = v2 >= 50;
      let vm = -70;
      if (!fired) {
        vm = -70 + (v2 / 50) * 12 * Math.exp(-Math.pow((t - 2.0) / 1.1, 2));
      } else {
        const spike = 110 * Math.exp(-Math.pow((t - 2.4) / 0.55, 2));
        const undershoot = -14 * Math.exp(-Math.pow((t - 4.6) / 1.15, 2));
        vm = -70 + spike + undershoot;
      }
      yVal = vm;
      yLabelAr = 'جهد الغشاء (mV)';
      yLabelEn = 'Membrane Potential (mV)';
      yUnit = 'mV';
      out = `${vm.toFixed(1)} mV`;
      state = !fired
        ? (isAr ? 'دون العتبة (جهد راحة)' : 'Sub-Threshold (Resting)')
        : (vm > 0 ? (isAr ? 'ذروة إزالة الاستقطاب ⚡' : 'Depolarization Peak ⚡') : (vm < -73 ? (isAr ? 'فرط الاستقطاب 📉' : 'Hyperpolarization 📉') : (isAr ? 'إعادة الاستقطاب' : 'Repolarizing')));
      milestone = vm > 0;
      freq = Math.round(220 + Math.max(0, (vm + 85) / 130) * 520);
      sensoryType = milestone ? 'chime' : 'hum';
      break;
    }

    case 'physiology': {
      const bpmRaw = 65 + v1 * 1.15;
      const bpm = Math.round(bpmRaw);
      yVal = bpmRaw;
      yLabelAr = 'معدل النبض (bpm)';
      yLabelEn = 'Heart Rate (bpm)';
      yUnit = 'bpm';
      out = `${bpm} bpm`;
      state = bpm > 130
        ? (isAr ? 'جهد قلبي مرتفع 🫀' : 'High Cardio Load 🫀')
        : (isAr ? 'معدل طبيعي' : 'Normal Rate');
      milestone = bpm > 140;
      freq = Math.round(180 + bpm * 2.5);
      break;
    }

    case 'micro': {
      const growthRaw = Math.max(0, v2 * Math.exp(-0.028 * Math.max(0, v1)));
      const growth = Math.round(growthRaw);
      yVal = growthRaw;
      yLabelAr = 'نمو المستعمرة (%)';
      yLabelEn = 'Colony Growth (%)';
      yUnit = '%';
      out = `${growth}%`;
      state = v1 > 60
        ? (isAr ? 'تثبيط حيوي فعّال 🧫' : 'Effective Inhibition 🧫')
        : (growth > 55 ? (isAr ? 'نمو بكتيري نشط' : 'Active Growth') : (isAr ? 'نمو محدود' : 'Limited Growth'));
      milestone = v1 > 60;
      freq = Math.round(210 + growth * 4.5);
      sensoryType = 'bubble';
      break;
    }

    case 'glacier': {
      const balVal = v2 - (v1 + 10) * 0.2;
      yVal = balVal;
      yLabelAr = 'توازن الجليد (m/yr)';
      yLabelEn = 'Mass Balance (m/yr)';
      yUnit = 'm/yr';
      out = `${balVal.toFixed(2)} m/yr`;
      state = balVal > 0
        ? (isAr ? 'تقدم النهر الجليدي 🏔️' : 'Glacier Advancing 🏔️')
        : (isAr ? 'تراجع وذوبان' : 'Glacier Retreating');
      milestone = balVal < -1;
      freq = Math.round(Math.max(140, 300 + balVal * 60));
      break;
    }

    case 'dating': {
      const ageVal = v2 * Math.log2(100 / Math.max(1, v1));
      yVal = ageVal;
      yLabelAr = 'العمر الإشعاعي (kyr)';
      yLabelEn = 'Radiometric Age (kyr)';
      yUnit = 'kyr';
      out = `${ageVal.toFixed(1)} kyr`;
      state = isAr ? 'تأريخ إشعاعي دقيق ⏳' : 'Radiometric Age ⏳';
      milestone = v1 === 50;
      freq = Math.round(220 + (100 - v1) * 4);
      break;
    }

    case 'climate': {
      const tempVal = 14 + ((v1 - 280) / 120) - (v2 - 50) * 0.04;
      yVal = tempVal;
      yLabelAr = 'متوسط الحرارة (°C)';
      yLabelEn = 'Mean Temp (°C)';
      yUnit = '°C';
      out = `${tempVal.toFixed(1)} °C`;
      state = tempVal > 16.5
        ? (isAr ? 'احترار مناخي مرتفع 🌡️' : 'High Warming 🌡️')
        : (isAr ? 'مناخ مستقر 🌍' : 'Stable Climate 🌍');
      milestone = tempVal > 16.5;
      freq = Math.round(200 + (tempVal - 12) * 55);
      break;
    }

    case 'renewable': {
      const kwVal = v1 * v2 * 0.08;
      yVal = kwVal;
      yLabelAr = 'القدرة الكهربائية (kW)';
      yLabelEn = 'Power Output (kW)';
      yUnit = 'kW';
      out = `${kwVal.toFixed(1)} kW`;
      state = kwVal > 200
        ? (isAr ? 'إنتاج طاقة عالٍ ☀️' : 'High Power Output ☀️')
        : (isAr ? 'توليد مستقر' : 'Steady Generation');
      milestone = kwVal > 200;
      freq = Math.round(200 + Math.min(550, kwVal * 1.5));
      break;
    }

    default: {
      const idxRaw = Math.max(0, Math.min(100, 50 + (v2 - v1) * 0.5));
      const idx = Math.round(idxRaw);
      yVal = idxRaw;
      yLabelAr = 'التوازن البيئي (%)';
      yLabelEn = 'Ecosystem Balance (%)';
      yUnit = '%';
      out = `${idx}%`;
      state = idx >= 60
        ? (isAr ? 'نظام بيئي متوازن 🌍' : 'Balanced Ecosystem 🌍')
        : (isAr ? 'تخثث / إجهاد بيئي' : 'Ecological Stress');
      milestone = idx < 35;
      freq = Math.round(200 + idx * 4.5);
      break;
    }
  }

  if (yVal === null || !Number.isFinite(yVal)) {
    const numMatch = String(out).match(/-?\d+(?:\.\d+)?/);
    yVal = numMatch ? parseFloat(numMatch[0]) : ratio * 100;
  }

  if (stateTone === 'info' && milestone) {
    stateTone = 'optimal';
  }

  if (!summary) {
    summary = isAr
      ? `تجربة ${exp.ar}، الناتج ${out}، الحالة ${state}.`
      : `${exp.en}, output ${out}, state ${state}.`;
  }

  return {
    output: out,
    state,
    stateTone,
    yVal,
    yLabelAr,
    yLabelEn,
    yUnit,
    freq,
    milestone,
    summary,
    sensoryType,
    sensoryIntensity
  };
}

/**
 * Compute exact mathematical curve series across [var1.min .. var1.max] for ANY of the 354 experiments.
 */
export function computeChartSeries(exp, currentV1, currentV2, currentV3, lang = 'ar', steps = 64) {
  const var1 = exp?.variables?.[0] || { min: 0, max: 100, unitAr: '', unitEn: '', labelAr: 'X', labelEn: 'X' };
  const minX = Number(var1.min);
  const maxX = Number(var1.max);
  const span = maxX - minX || 1;
  const points = [];

  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i <= steps; i++) {
    const x = minX + (span * i) / steps;
    const ev = evaluateExperiment(exp, x, currentV2, lang, currentV3);
    const y = Number.isFinite(ev.yVal) ? ev.yVal : 0;
    points.push({ x, y });
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const curEv = evaluateExperiment(exp, currentV1, currentV2, lang, currentV3);
  const curY = Number.isFinite(curEv.yVal) ? curEv.yVal : 0;

  // Fixed canonical Y-bounds for pH scale (0..14) so titration S-curves look textbook-perfect!
  if (exp.engine === 'titration' || exp.engine === 'ph_scale') {
    minY = 0;
    maxY = 14;
  } else {
    const yPad = (maxY - minY) * 0.12 || 1;
    minY = Math.min(minY, curY) - yPad * 0.35;
    maxY = Math.max(maxY, curY) + yPad;
    if (minY > 0 && minY < maxY * 0.25) minY = 0;
  }

  const isAr = lang === 'ar';
  return {
    points,
    minX,
    maxX,
    minY,
    maxY,
    currentX: Number(currentV1),
    currentY: curY,
    xLabel: isAr ? var1.labelAr : var1.labelEn,
    xUnit: isAr ? (var1.unitAr || var1.unit || '') : (var1.unitEn || var1.unit || ''),
    yLabel: isAr ? curEv.yLabelAr : curEv.yLabelEn,
    yUnit: curEv.yUnit || '',
    evalResult: curEv
  };
}

/**
 * Compute exact preset slider values for 'low' | 'mid' | 'high'.
 */
export function getPresetValues(exp, mode, currentV2) {
  const var1 = exp.variables?.[0] || { min: exp.min1, max: exp.max1, default: exp.def1 };
  const var2 = exp.variables?.[1] || { min: exp.min2, max: exp.max2, default: exp.def2 };
  const min1 = var1.min;
  const max1 = var1.max;
  let v1 = var1.default;
  let v2 = Number.isFinite(Number(currentV2)) ? Number(currentV2) : var2.default;

  if (exp.engine === 'titration') {
    const eqVol = Math.min(max1, (v2 * 25) / 0.10);
    v1 = mode === 'low' ? 5 : (mode === 'mid' ? Number(eqVol.toFixed(1)) : Number(Math.min(max1, eqVol + 15).toFixed(1)));
  } else if (exp.engine === 'forces_motion') {
    if (mode === 'low') { v1 = 80; v2 = 220; }
    else if (mode === 'mid') { v1 = 150; v2 = 150; }
    else { v1 = 240; v2 = 80; }
  } else if (exp.engine === 'states') {
    v1 = mode === 'low' ? 10 : (mode === 'mid' ? 60 : 300);
  } else if (exp.engine === 'flame') {
    v1 = mode === 'low' ? 1 : (mode === 'mid' ? 4 : 6);
  } else if (exp.engine === 'neuron') {
    v1 = mode === 'low' ? 0.6 : (mode === 'mid' ? 2.4 : 4.6);
  } else if (exp.engine === 'mitosis' || exp.engine === 'enzyme') {
    v1 = mode === 'low' ? 12 : (mode === 'mid' ? 37 : 52);
  } else if (exp.engine === 'projectile' && mode === 'mid') {
    v1 = 30;
    v2 = 45;
  } else {
    const frac = mode === 'low' ? 0.18 : (mode === 'mid' ? 0.50 : 0.86);
    v1 = Number((min1 + (max1 - min1) * frac).toFixed(2));
  }

  return { v1, v2 };
}
