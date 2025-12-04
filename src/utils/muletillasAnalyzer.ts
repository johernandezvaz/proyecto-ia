export type MuletillaAnalysis = {
  totalMuletillas: number;
  muletillasPorPalabra: { [muletilla: string]: number };
  textoOriginal: string;
  textoSinMuletillas: string;
  sugerenciasEnEspañol: string[];
};

const MULETILLAS_ESPAÑOLAS = [
  'este',
  'pues',
  'o sea',
  'mmm',
  'eh',
  'este...',
  'pues...',
  'como que',
  'sabes',
  'tipo',
  'algo así',
  'entonces',
  'bueno',
  'okey',
  'okey...',
  'ya sabes',
  'digamos',
  'osea',
  'ósea',
  'esteee',
  'ajá',
  'aja',
  'claro',
  'mira',
  'viste',
  'entiendes',
  'verdad',
  'no sé',
  'como',
  'em',
  'mm',
  'ah',
  'ehm',
  'emm',
  'eeh',
  'yyyy',
  'ok'
];

const normalizarTexto = (texto: string): string => {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
};

const crearPatronMuletilla = (muletilla: string): RegExp => {
  const escapada = muletilla.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escapada}\\b`, 'gi');
};

export function analizarMuletillas(texto: string): MuletillaAnalysis {
  if (!texto || texto.trim().length === 0) {
    return {
      totalMuletillas: 0,
      muletillasPorPalabra: {},
      textoOriginal: texto,
      textoSinMuletillas: texto,
      sugerenciasEnEspañol: []
    };
  }

  const textoOriginal = texto;
  const textoNormalizado = normalizarTexto(texto);
  const muletillasPorPalabra: { [muletilla: string]: number } = {};
  let textoSinMuletillas = texto;
  let totalMuletillas = 0;

  const muletillasOrdenadas = [...MULETILLAS_ESPAÑOLAS].sort((a, b) => b.length - a.length);

  for (const muletilla of muletillasOrdenadas) {
    const muletillaNormalizada = normalizarTexto(muletilla);
    const patron = crearPatronMuletilla(muletillaNormalizada);

    const coincidencias = textoNormalizado.match(patron);

    if (coincidencias && coincidencias.length > 0) {
      const cantidad = coincidencias.length;
      muletillasPorPalabra[muletilla] = cantidad;
      totalMuletillas += cantidad;

      const patronOriginal = crearPatronMuletilla(muletilla);
      textoSinMuletillas = textoSinMuletillas.replace(patronOriginal, ' ');
    }
  }

  textoSinMuletillas = textoSinMuletillas.replace(/\s+/g, ' ').trim();

  const sugerenciasEnEspañol = generarSugerencias(muletillasPorPalabra, totalMuletillas);

  return {
    totalMuletillas,
    muletillasPorPalabra,
    textoOriginal,
    textoSinMuletillas,
    sugerenciasEnEspañol
  };
}

function generarSugerencias(
  muletillasPorPalabra: { [muletilla: string]: number },
  totalMuletillas: number
): string[] {
  const sugerencias: string[] = [];

  if (totalMuletillas === 0) {
    sugerencias.push('¡Excelente! No se detectaron muletillas en tu discurso.');
    return sugerencias;
  }

  const muletillasOrdenadas = Object.entries(muletillasPorPalabra)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  if (totalMuletillas >= 15) {
    sugerencias.push('Tienes un número elevado de muletillas. Practica pausas en silencio en lugar de usar palabras de relleno.');
  } else if (totalMuletillas >= 8) {
    sugerencias.push('El uso de muletillas es moderado. Sé más consciente de ellas para reducirlas.');
  } else {
    sugerencias.push('Buen control de muletillas. Mantén este nivel con práctica constante.');
  }

  for (const [muletilla, cantidad] of muletillasOrdenadas) {
    if (cantidad >= 5) {
      sugerencias.push(`Reduce el uso de "${muletilla}" (${cantidad} veces detectadas) para sonar más seguro.`);
    } else if (cantidad >= 3) {
      sugerencias.push(`La palabra "${muletilla}" aparece ${cantidad} veces. Intenta evitarla.`);
    }
  }

  if (muletillasPorPalabra['o sea'] || muletillasPorPalabra['osea'] || muletillasPorPalabra['ósea']) {
    sugerencias.push('Evita "o sea" repetitivo y ve directo al punto.');
  }

  if (muletillasPorPalabra['pues'] && muletillasPorPalabra['pues'] >= 3) {
    sugerencias.push('El uso frecuente de "pues" puede denotar inseguridad. Intenta eliminarlo.');
  }

  if (muletillasPorPalabra['este'] && muletillasPorPalabra['este'] >= 4) {
    sugerencias.push('Reemplaza "este" con pausas breves para dar más profesionalismo a tu discurso.');
  }

  if ((muletillasPorPalabra['mmm'] || 0) + (muletillasPorPalabra['eh'] || 0) + (muletillasPorPalabra['em'] || 0) >= 5) {
    sugerencias.push('Los sonidos de relleno (mmm, eh, em) indican vacilación. Practica mantener silencio en su lugar.');
  }

  return sugerencias.slice(0, 5);
}
