import { round } from './electricalUtils';

export const shortCircuitConfig = {
  version: "2.1",
  ar: {
    title: "حاسبة مستوى القصر (مبسطة)",
    description: "تقدير مبسط لتيار قصر ثلاثي الأطوار؛ ليس دراسة IEC 60909 ولا يُستخدم لاختيار أجهزة الحماية",
    inputs: {
      transformer_kVA: { label: "قدرة المحول", unit: { metric: "kVA", imperial: "kVA" } },
      voltage_V: { label: "الجهد", unit: { metric: "V", imperial: "V" } },
      impedance_percent: { label: "معاوقة المحول", unit: { metric: "%", imperial: "%" } },
      includeDownstream: { label: "تضمين نقطة لاحقة", unit: "" },
      cableLength_m: { label: "طول الكابل", unit: { metric: "m", imperial: "m" } },
      cableImpedance_mOhm: { label: "معاوقة الكابل", unit: { metric: "mΩ/m", imperial: "mΩ/m" } }
    },
    outputs: {
      nominalCurrent_A: { label: "التيار الاسمي", unit: { metric: "A", imperial: "A" } },
      faultCurrent_transformer_kA: { label: "تيار القصر عند المحول", unit: { metric: "kA", imperial: "kA" } },
      faultCurrent_downstream_kA: { label: "تيار القصر (نقطة لاحقة)", unit: { metric: "kA", imperial: "kA" } }
    }
  },
  en: {
    title: "Short Circuit Level Calculator (Basic)",
    description: "Simplified balanced three-phase fault estimate only; not an IEC 60909 study or suitable for protective-device selection",
    inputs: {
      transformer_kVA: { label: "Transformer Rating", unit: { metric: "kVA", imperial: "kVA" } },
      voltage_V: { label: "Voltage", unit: { metric: "V", imperial: "V" } },
      impedance_percent: { label: "Transformer Impedance", unit: { metric: "%", imperial: "%" } },
      includeDownstream: { label: "Include Downstream Point", unit: "" },
      cableLength_m: { label: "Cable Length", unit: { metric: "m", imperial: "m" } },
      cableImpedance_mOhm: { label: "Cable Impedance", unit: { metric: "mΩ/m", imperial: "mΩ/m" } }
    },
    outputs: {
      nominalCurrent_A: { label: "Nominal Current", unit: { metric: "A", imperial: "A" } },
      faultCurrent_transformer_kA: { label: "Fault Current at Transformer", unit: { metric: "kA", imperial: "kA" } },
      faultCurrent_downstream_kA: { label: "Fault Current (Downstream)", unit: { metric: "kA", imperial: "kA" } }
    }
  }
};

// Preliminary balanced 3-phase scalar impedance model, not IEC 60909.
// Reject unsupported magnitudes instead of returning a plausible zero on failure.
export function calculateShortCircuitResults(inputs, unitsMode = 'metric', language = 'en') {
  const ar = language === 'ar';
  const errors = [];
  const warnings = [];
  const fail = (en, arabic) => errors.push(ar ? arabic : en);
  if (!inputs || typeof inputs !== 'object' || Array.isArray(inputs)) {
    fail('Enter valid calculator inputs', 'يرجى إدخال قيم صحيحة للحاسبة');
    return { outputs: {}, warnings, errors };
  }

  // Supported software envelope, not limits prescribed by IEC 60909.
  const readPositive = (key, enName, arName, min = 1e-6, max = 1e9) => {
    const raw = inputs[key];
    let value = NaN;
    if (typeof raw === 'number') value = raw;
    if (typeof raw === 'string') {
      const cleaned = raw.trim();
      // Reject hex, blank, booleans, Infinity and partial numeric input.
      if (/^[+]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(cleaned)) {
        value = Number(cleaned.replace(/,/g, ''));
      }
    }
    if (!Number.isFinite(value) || value <= 0) {
      fail(`${enName} must be a finite positive number`,
           `يجب أن تكون قيمة ${arName} رقماً موجباً ومحدوداً`);
    }
    else if (value < min || value > max) {
      fail(`${enName} must be between ${min} and ${max} (calculator limits)`,
           `يجب أن تكون قيمة ${arName} بين ${min} و${max} (حدود الحاسبة)`);
    }
    return value;
  };

  const rating = readPositive('transformer_kVA', 'Transformer kVA', 'قدرة المحول');
  const voltage = readPositive('voltage_V', 'Voltage', 'الجهد', 1, 1e6);
  const impedance = readPositive('impedance_percent', 'Impedance %', 'نسبة معاوقة المحول');
  if (Number.isFinite(impedance) && impedance >= 1e-6 && impedance <= 1e9 && (impedance < 1 || impedance > 20)) {
    fail('Impedance % must be between 1 and 20', 'يجب أن تتراوح نسبة المعاوقة بين 1 و20');
  }

  const downstream = inputs.includeDownstream === true;
  if (inputs.includeDownstream !== undefined && typeof inputs.includeDownstream !== 'boolean') {
    fail('Downstream selection must be true or false', 'يجب تحديد خيار النقطة اللاحقة بشكل صحيح');
  }
  const length = downstream ? readPositive('cableLength_m', 'Cable Length', 'طول الكابل') : 0;
  const cableRate = downstream ? readPositive('cableImpedance_mOhm', 'Cable Impedance', 'معاوقة الكابل') : 0;
  if (errors.length) return { outputs: {}, warnings, errors };

  const positiveFinite = (...values) =>
    values.every(value => Number.isFinite(value) && value > 0);
  const ratingVA = rating * 1000;
  const phaseVoltage = Math.sqrt(3) * voltage;
  const nominal = ratingVA / phaseVoltage;
  const terminal = (nominal * 100) / impedance;
  const nominalRounded = round(nominal, 1);
  const terminalRounded = round(terminal / 1000, 2);

  if (!positiveFinite(ratingVA, phaseVoltage, nominal, terminal, nominalRounded, terminalRounded)) {
    fail('Input magnitude is outside the supported numerical range',
         'قيمة المدخلات خارج النطاق العددي المدعوم');
    return { outputs: {}, warnings, errors };
  }

  const outputs = {
    nominalCurrent_A: nominalRounded,
    faultCurrent_transformer_kA: terminalRounded
  };

  if (downstream) {
    // mΩ: V_LL² × z% / (100 × S_kVA), with scalar per-phase cable impedance.
    const voltageSquared = voltage * voltage;
    const numerator = voltageSquared * impedance;
    const denominator = rating * 100;
    const transformerZ = numerator / denominator;
    const cableZ = length * cableRate;
    const totalZ = transformerZ + cableZ;
    const downstreamA = (voltage * 1000) / (Math.sqrt(3) * totalZ);
    const downstreamRounded = round(downstreamA / 1000, 2);
    if (!positiveFinite(voltageSquared, numerator, denominator, transformerZ,
                        cableZ, totalZ, downstreamA, downstreamRounded)) {
      fail('Downstream impedance calculation is outside the supported numerical range',
           'حساب المعاوقة اللاحقة خارج النطاق العددي المدعوم');
      return { outputs: {}, warnings: [], errors };
    }
    outputs.faultCurrent_downstream_kA = downstreamRounded;
    warnings.push(ar
      ? 'تقدير مبسط لقصر ثلاثي الأطوار باستخدام جمع عددي لمعاوقة الكابل لكل طور بوحدة ملي أوم/متر؛ لا يشمل R+jX أو معاوقة المصدر أو مساهمة المحركات أو معاملات IEC 60909. يلزم إجراء دراسة تفصيلية قبل اختيار أجهزة الحماية.'
      : 'Simplified downstream balanced three-phase scalar per-phase impedance estimate in mΩ/m; excludes R+jX, source impedance, motor contribution and IEC 60909 factors. A full study is required before selecting protection devices.');
  }

  warnings.push(ar
    ? 'هذا حساب أولي فقط؛ يلزم إجراء دراسة تفصيلية لتيار القصر للتصميم النهائي.'
    : 'This is a basic calculation - detailed fault level study required for final design');
  warnings.push(ar
    ? 'تحقق من سعات القطع لجميع أجهزة الحماية بناءً على دراسة تيارات القصر.'
    : 'Verify all protective device breaking capacities against calculated fault levels');
  if (terminalRounded > 50) {
    warnings.push(ar
      ? 'تيار القصر مرتفع؛ تحقق من تصنيفات معدات التوزيع والكابلات.'
      : 'High fault current - verify switchgear and cable ratings');
  }
  return { outputs, warnings, errors };
}

export const shortCircuitDefaults = {
  metric: {
    transformer_kVA: 1000,
    voltage_V: 400,
    impedance_percent: 6,
    includeDownstream: false,
    cableLength_m: 0,
    cableImpedance_mOhm: 0
  },
  imperial: {
    transformer_kVA: 1000,
    voltage_V: 400,
    impedance_percent: 6,
    includeDownstream: false,
    cableLength_m: 0,
    cableImpedance_mOhm: 0
  }
};

export const shortCircuitRelated = ['breaker-sizing', 'transformer-sizing'];