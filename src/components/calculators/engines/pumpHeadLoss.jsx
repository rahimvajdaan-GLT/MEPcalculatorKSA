// Pump Head Loss Calculator
// For chilled water and heating systems

export const pumpHeadLossConfig = {
  ar: {
    title: "حاسبة فقدان ضغط المضخة",
    description: "حساب الضغط الكلي المطلوب لمضخات المياه المبردة والتسخين",
    introContent: `
تساعد هذه الحاسبة في تحديد رأس الضغط المطلوب لمضخات أنظمة المياه المبردة ومياه التسخين.

## مكونات رأس المضخة

1. **فقدان الأنابيب المستقيمة**: الاحتكاك في الأنابيب
2. **فقدان الملحقات**: الكوع، T، الصمامات
3. **فقدان المعدات**: المبادلات الحرارية، ملفات التبريد
4. **رأس الارتفاع**: للأنظمة المفتوحة فقط

## الصيغة العامة

H_total = H_friction + H_fittings + H_equipment + H_elevation

## معدلات الفقدان النموذجية

| المكون | الفقدان النموذجي |
|--------|-----------------|
| أنابيب (ل كل 100م) | 2-4 م |
| ملف تبريد | 3-6 م |
| صمام موازنة | 1-3 م |
| مبادل حراري | 3-8 م |

## قواعد التصميم

- السرعة المثلى: 1.5-2.5 م/ث
- فقدان الأنابيب: 200-400 Pa/m
- هامش أمان: 10-20%
    `,
    inputs: {
      pipeLength: { label: "طول الأنابيب الكلي", unit: { metric: "متر", imperial: "قدم" } },
      frictionLoss: { label: "معدل فقدان الاحتكاك", unit: { metric: "متر لكل 100 متر", imperial: "قدم لكل 100 قدم" } },
      fittingsLoss: { label: "فقدان الملحقات والصمامات", unit: { metric: "متر", imperial: "قدم" } },
      equipmentLoss: { label: "فقدان المعدات (ملفات، مبادلات)", unit: { metric: "متر", imperial: "قدم" } },
      elevationHead: { label: "رأس الارتفاع (للأنظمة المفتوحة)", unit: { metric: "متر", imperial: "قدم" } }
    },
    outputs: {
      pipeFrictionHead: { label: "فقدان احتكاك الأنابيب", unit: { metric: "متر", imperial: "قدم" } },
      totalHead: { label: "رأس المضخة الكلي", unit: { metric: "متر", imperial: "قدم" } },
      withSafety: { label: "مع هامش أمان 15%", unit: { metric: "متر", imperial: "قدم" } },
      pressureBar: { label: "الضغط المكافئ (مع الهامش)", unit: { metric: "بار", imperial: "psi" } }
    },
    faq: [
      { question: "ما الفرق بين النظام المفتوح والمغلق؟", answer: "النظام المفتوح يحتاج رأس ارتفاع، المغلق لا يحتاج." },
      { question: "كيف أحسب فقدان الملحقات؟", answer: "استخدم جداول الطول المكافئ أو معاملات K." },
      { question: "ما هو هامش الأمان المناسب؟", answer: "10-15% للأنظمة الجديدة، 20% للقديمة." },
      { question: "هل يشمل الحساب ضغط التشغيل؟", answer: "لا، هذا فقط رأس المضخة المطلوب للتغلب على الفقدان." }
    ],
    assumptions: [
      "نظام مغلق: رأس الارتفاع صفر؛ للنظام المفتوح أدخل ارتفاعاً غير سالب فقط",
      "أنابيب حديد أسود جديدة",
      "الضغط المكافئ يفترض كثافة الماء 1000 كغ/م³ وتسارع الجاذبية 9.80665 م/ث²؛ هامش 15% افتراضي",
      "لا يوجد هواء محبوس"
    ]
  },
  en: {
    title: "Pump Head Loss Calculator",
    description: "Calculate total head required for chilled water and heating water pumps",
    introContent: `
This calculator helps determine the required pump head for chilled water and heating water systems.

## Pump Head Components

1. **Straight Pipe Loss**: Friction in pipes
2. **Fittings Loss**: Elbows, Tees, valves
3. **Equipment Loss**: Heat exchangers, cooling coils
4. **Elevation Head**: For open systems only

## General Formula

H_total = H_friction + H_fittings + H_equipment + H_elevation

## Typical Loss Rates

| Component | Typical Loss |
|-----------|-------------|
| Pipes (per 100m) | 2-4 m |
| Cooling Coil | 3-6 m |
| Balancing Valve | 1-3 m |
| Heat Exchanger | 3-8 m |

## Design Rules

- Optimal velocity: 1.5-2.5 m/s
- Pipe loss: 200-400 Pa/m
- Safety margin: 10-20%
    `,
    inputs: {
      pipeLength: { label: "Total Pipe Length", unit: { metric: "m", imperial: "ft" } },
      frictionLoss: { label: "Friction Loss Rate", unit: { metric: "m/100 m", imperial: "ft/100 ft" } },
      fittingsLoss: { label: "Fittings & Valves Loss", unit: { metric: "m", imperial: "ft" } },
      equipmentLoss: { label: "Equipment Loss (coils, exchangers)", unit: { metric: "m", imperial: "ft" } },
      elevationHead: { label: "Elevation Head (open systems)", unit: { metric: "m", imperial: "ft" } }
    },
    outputs: {
      pipeFrictionHead: { label: "Pipe Friction Head", unit: { metric: "m", imperial: "ft" } },
      totalHead: { label: "Total Pump Head", unit: { metric: "m", imperial: "ft" } },
      withSafety: { label: "With 15% Safety Margin", unit: { metric: "m", imperial: "ft" } },
      pressureBar: { label: "Equivalent Pressure (with margin)", unit: { metric: "bar", imperial: "psi" } }
    },
    faq: [
      { question: "What's the difference between open and closed systems?", answer: "Open systems need elevation head, closed systems don't." },
      { question: "How do I calculate fittings loss?", answer: "Use equivalent length tables or K-factors." },
      { question: "What is the appropriate safety margin?", answer: "10-15% for new systems, 20% for older ones." },
      { question: "Does the calculation include operating pressure?", answer: "No, this is only the pump head needed to overcome losses." }
    ],
    assumptions: [
      "Closed water system: elevation head must be zero; open systems: enter nonnegative lift only",
      "New black steel pipes",
      "Equivalent pressure assumes water density 1000 kg/m³ and gravity 9.80665 m/s²; 15% margin is an assumption",
      "No trapped air"
    ]
  }
};

// Preliminary water-system estimate. Friction rate is head per 100 units
// of pipe length (m/100 m or ft/100 ft), not an absolute head per metre.
// References: https://datatool.pumps.org/fluid-flow-iii/general
// https://www1.eere.energy.gov/manufacturing/tech_assistance/pdfs/pump.pdf
// Elevation: nonnegative lift only; closed-loop systems use zero.
// Pressure conversion assumes water at 1000 kg/m³, g = 9.80665 m/s².
export function calculatePumpHeadLoss(inputs, unitsMode = 'metric', language = 'en') {
  const ar = language === 'ar';
  const warnings = [];
  const errors = [];
  const fail = (en, arabic) => ({ outputs: {}, warnings: [], errors: [ar ? arabic : en] });
  if (unitsMode !== 'metric' && unitsMode !== 'imperial') {
    return fail('Unsupported units mode', 'وحدة القياس غير مدعومة');
  }
  if (!inputs || typeof inputs !== 'object' || Array.isArray(inputs)) {
    return fail('Enter valid calculator inputs', 'يرجى إدخال قيم صحيحة للحاسبة');
  }
  const values = {};
  for (const key of ['pipeLength', 'frictionLoss', 'fittingsLoss', 'equipmentLoss', 'elevationHead']) {
    const raw = inputs[key];
    const parsed = typeof raw === 'number' ? raw
      : typeof raw === 'string' && /^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()) ? Number(raw) : NaN;
    if (!Number.isFinite(parsed) || parsed < 0) {
      const label = pumpHeadLossConfig[ar ? 'ar' : 'en'].inputs[key].label;
      return fail(label + ' must be a finite nonnegative number', 'يجب أن تكون قيمة ' + label + ' رقماً محدوداً غير سالب');
    }
    values[key] = parsed;
  }

  // Calculate in the selected length unit BEFORE converting head to pressure.
  const pipeFrictionHead = values.pipeLength / 100 * values.frictionLoss;
  const totalHead = pipeFrictionHead + values.fittingsLoss + values.equipmentLoss + values.elevationHead;
  const withSafety = totalHead * 1.15;
  const headMetres = withSafety * (unitsMode === 'imperial' ? 0.3048 : 1);
  const pressurePa = headMetres * 9806.65;
  const pressure = pressurePa / (unitsMode === 'metric' ? 100000 : 6894.757293168);
  if (![pipeFrictionHead, totalHead, withSafety, headMetres, pressurePa, pressure].every(Number.isFinite)) {
    return fail('Calculation outside supported numerical range', 'الحساب خارج النطاق العددي المدعوم');
  }
  if (totalHead * (unitsMode === 'imperial' ? 0.3048 : 1) > 50) {
    warnings.push(ar ? 'رأس المضخة مرتفع - تحقق من تصميم الشبكة' : 'High pump head - verify system design');
  }

  // Relative epsilon resolves decimal half-step noise (e.g. 3 × 1.15).
  const rounded = (value, scale) => Math.round((value + Number.EPSILON * value) * scale) / scale;
  const outputs = {
    pipeFrictionHead: rounded(pipeFrictionHead, 10),
    totalHead: rounded(totalHead, 10),
    withSafety: rounded(withSafety, 10),
    pressureBar: rounded(pressure, unitsMode === 'metric' ? 100 : 10)
  };
  if (!Object.values(outputs).every(Number.isFinite)) {
    return fail('Calculation outside supported numerical range', 'الحساب خارج النطاق العددي المدعوم');
  }
  return { outputs, warnings, errors };
}

export const pumpHeadLossDefaults = {
  metric: { pipeLength: 100, frictionLoss: 3, fittingsLoss: 5, equipmentLoss: 8, elevationHead: 0 },
  imperial: { pipeLength: 330, frictionLoss: 10, fittingsLoss: 16, equipmentLoss: 26, elevationHead: 0 }
};

export const pumpHeadLossRelated = ['chilled-water-pipe-sizing', 'fan-esp'];