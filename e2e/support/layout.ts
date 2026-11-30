import type { Locator } from '@playwright/test';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Mede vários elementos no mesmo instante, numa única chamada ao navegador.
 *
 * Duas chamadas seguidas a `boundingBox()` podem cair em lados diferentes de um quadro: logo
 * depois de rolar, o `reveal-on-scroll` ainda está com o deslocamento de 2rem, e no quadro
 * seguinte não está mais. Medidos assim, um elemento sai 32 px mais baixo que o outro sem que
 * o layout tenha mudado (ver docs/TROUBLESHOOTING.md).
 */
export async function measureTogether(...locators: Locator[]): Promise<Box[]> {
  const [first, ...others] = locators;
  const handles = await Promise.all(others.map((locator) => locator.elementHandle()));

  return first.evaluate(
    (element, rest) =>
      [element, ...rest].map((target) => {
        if (!target) throw new Error('Elemento não encontrado para medir.');
        const { x, y, width, height } = target.getBoundingClientRect();
        return { x, y, width, height };
      }),
    handles
  );
}
