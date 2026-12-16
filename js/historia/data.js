(() => {
  const curvePoints = [
    [80, 258], [120, 257], [160, 256], [200, 254], [245, 252], [290, 250],
    [340, 246], [390, 241], [440, 236], [490, 230], [540, 224], [590, 217],
    [640, 208], [695, 190], [745, 170], [800, 148], [855, 132], [905, 114],
    [960, 94], [1015, 76], [1065, 55], [1120, 34], [1182, 26], [1244, 20]
  ];

  const dateAnchors = [
    { x: 80, label: '2014 · 12 años' },
    { x: 140, label: '2016 · 14 años' },
    { x: 200, label: 'Sep 2018 · 16 años' },
    { x: 270, label: '2020 · 18 años' },
    { x: 340, label: 'Oct 2021 · 19 años' },
    { x: 420, label: 'Feb 2022 · 20 años' },
    { x: 490, label: 'Dic 2022 · 20 años' },
    { x: 640, label: 'Sep 2023 · 21 años' },
    { x: 800, label: 'Nov 2024 · 22 años' },
    { x: 900, label: 'Ene 2025 · 23 años' },
    { x: 960, label: 'Jul 2025 · 23 años' },
    { x: 1120, label: 'Dic 2026 · 24 años' },
    { x: 1182, label: 'Jun 2027 · 25 años' },
    { x: 1244, label: 'Sep 2027 · 25 años' }
  ];

  const milestones = [
    {
      x: 80,
      maxX: 159,
      meta: '2002–2017 · 12–15 años · Etapa 1 de 8',
      tag: 'Curiosidad por la economía',
      title: 'Cuando empezó la curiosidad por el dinero',
      paragraphs: [
        'Nací en 2002 y durante mi infancia viví totalmente al margen de las finanzas. Todo cambió con 12 años, en 2014, cuando empecé a hacerme preguntas sobre cómo funcionaba el dinero y la economía.',
        'Entre los 13 y los 15 años pasé de la simple curiosidad a aprender por mi cuenta todos los días: en marzo de 2018 cerré esa primera etapa puramente teórica antes de dar un giro distinto.'
      ],
      highlights: [
        '2002–2013: infancia lejos del mundo financiero',
        '2014–2017 (12 a 15 años): pasión autodidacta por la economía',
        'Marzo 2018: fin de la etapa solo leyendo desde fuera'
      ]
    },
    {
      x: 200,
      maxX: 289,
      meta: '2018–2020 · 16–18 años · Etapa 2 de 8',
      tag: 'Etapa en deporte',
      title: 'Disciplina y constancia desde el deporte',
      paragraphs: [
        'En septiembre de 2018 decidí estudiar deporte y pasé entre los 16 y los 18 años formándome en esa rama.',
        'Aunque luego orienté mi carrera hacia las finanzas, aquella etapa me dejó algo que sigo aplicando hoy con cada cliente: constancia, método y mentalidad de largo plazo.'
      ],
      highlights: [
        'Sep 2018 (16 años): inicio de estudios en deporte',
        '2019–2020: formación técnica y hábitos de disciplina',
        'Base personal antes de dar el salto a invertir de verdad'
      ]
    },
    {
      x: 340,
      maxX: 439,
      meta: 'Oct 2021 · 19 años · Etapa 3 de 8',
      tag: 'Primera inversión real',
      title: 'Empiezo a invertir mi propio dinero',
      paragraphs: [
        'En octubre de 2021, con 19 años, di el paso que lo cambió todo: dejé de leer solo teoría y empecé a invertir mi propio dinero en mercado real.',
        'Entender en primera persona qué se siente cuando ves fluctuar tus ahorros es precisamente lo que hoy me permite conectar con quien empieza desde cero y tiene dudas o miedo.'
      ],
      highlights: [
        'Octubre 2021 (19 años): primeras inversiones reales',
        'Del interés teórico a gestionar emociones y riesgo propios',
        'Aprendizaje directo de los errores típicos del principiante'
      ]
    },
    {
      x: 490,
      maxX: 589,
      meta: '2022 · 20 años · Etapa 4 de 8',
      tag: '+7.000 € facturados',
      title: 'Primer negocio de animaciones y cambio de rumbo',
      paragraphs: [
        'En febrero de 2022 abrí mi propio negocio de animaciones y en junio cerré definitivamente mi etapa en deporte. En diciembre ya había superado los 7.000 € facturados.',
        'Generar ingresos propios tan joven me obligó a aprender a separar gastos, ahorrar con margen y reinvertir beneficios con cabeza.'
      ],
      highlights: [
        'Febrero 2022: lanzamiento de negocio de animaciones',
        'Junio 2022: cierre definitivo de la etapa en deporte',
        'Diciembre 2022: más de 7.000 € facturados'
      ]
    },
    {
      x: 640,
      maxX: 744,
      meta: 'Sep 2023 · 21 años · Etapa 5 de 8',
      tag: 'Finanzas y Contabilidad',
      title: 'Grado en Finanzas y Contabilidad',
      paragraphs: [
        'En septiembre de 2023 entré en el Grado en Finanzas y Contabilidad para profesionalizar todo lo que había aprendido por experiencia propia.',
        'Unir la práctica real con formación universitaria en estados financieros, comisiones y valoración de activos me dio criterio para distinguir hechos de ruido.'
      ],
      highlights: [
        'Sep 2023 (21 años): entrada en Finanzas y Contabilidad',
        'Rigurosidad técnica en valoración, costes y riesgo',
        'Consolidación de una estrategia propia de largo plazo'
      ]
    },
    {
      x: 800,
      maxX: 904,
      meta: 'Nov 2024 · 22 años · Etapa 6 de 8',
      tag: '+100.000 € en gestión',
      title: 'Supero los 100.000 € bajo gestión',
      paragraphs: [
        'En noviembre de 2024, con 22 años, alcancé más de 100.000 € en gestión gracias a mantener el rumbo, ahorrar de forma constante y respetar el interés compuesto.',
        'Ese hito confirmó que ordenar tus finanzas y evitar decisiones impulsivas da resultados reales con el paso del tiempo.'
      ],
      highlights: [
        'Noviembre 2024 (22 años): +100.000 € gestionados',
        'Estrategia constante sin perseguir modas ni pelotazos',
        'Validación práctica del método que enseño en las sesiones'
      ]
    },
    {
      x: 960,
      maxX: 1064,
      meta: '2025 · 23 años · Etapa 7 de 8',
      tag: 'CFA y entrada en Allianz',
      title: 'Empiezo el CFA y entro en Allianz',
      paragraphs: [
        'En enero de 2025 inicié la preparación del CFA, una de las certificaciones financieras más exigentes del mundo, y en julio entré a trabajar en Allianz.',
        'Estar dentro de una gran financiera mientras sigo tratando dudas reales de particulares me da perspectiva práctica para explicar lo complejo en sencillo.'
      ],
      highlights: [
        'Enero 2025 (23 años): inicio de preparación del CFA',
        'Julio 2025: incorporación profesional a Allianz',
        'Puente directo entre rigor institucional y finanzas personales'
      ]
    },
    {
      x: 1120,
      maxX: 1244,
      meta: 'Dic 2026 – 2027 · 24–25 años · Etapa 8 de 8',
      tag: '250.000 € · Hoy y 2027',
      title: '250.000 € en gestión y el siguiente salto',
      paragraphs: [
        'Hoy gestiono 250.000 € mientras termino el Grado en Finanzas y Contabilidad, trabajo en Allianz y sigo preparando el CFA. Todo lo que comparto en sesiones 1 a 1 nace de haber recorrido cada paso desde cero, sin atajos.',
        'Para 2027 el plan es claro: graduarme en junio, aprobar el CFA en agosto y dar en septiembre el salto internacional. Mientras tanto, sigo acompañándote a ordenar tus finanzas con los pies en la tierra.'
      ],
      highlights: [
        'Dic 2026 (24 años): 250.000 € bajo gestión',
        'Jun–Ago 2027: fin de carrera y examen CFA',
        'Sep 2027: nueva etapa profesional fuera de España'
      ]
    }
  ];

  window.FM_HISTORIA_DATA = { curvePoints, dateAnchors, milestones };
})();
