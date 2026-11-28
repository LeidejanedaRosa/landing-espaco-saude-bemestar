import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { imagetools } from 'vite-imagetools';
import { defineConfig } from 'vitest/config';

const REQUIRED_ENV = ['VITE_SITE_URL', 'VITE_WHATSAPP_NUMBER', 'VITE_INSTAGRAM_URL'];

function assertRequiredEnv(mode: string) {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const missing = REQUIRED_ENV.filter((name) => !env[name]);

  if (missing.length > 0) {
    throw new Error(
      `Variáveis de ambiente ausentes: ${missing.join(', ')}. ` +
        'Copie .env.example para .env e preencha (na Vercel: Settings → Environment Variables).'
    );
  }
}

export default defineConfig(({ mode }) => {
  // Os testes unitários definem as variáveis de que precisam com vi.stubEnv.
  if (mode !== 'test') assertRequiredEnv(mode);

  return {
    plugins: [react(), tailwindcss(), imagetools()],
    test: {
      environment: 'jsdom',
      setupFiles: ['src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
      // O padrão é 5s. Com a máquina ocupada, os testes que clicam em várias abas passam disso
      // sem haver defeito, e o push é barrado.
      testTimeout: 15_000,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        // entry-client só liga o React ao DOM real; quem cobre esse caminho é o e2e.
        exclude: ['src/entry-client.tsx', 'src/test/**', 'src/**/*.test.{ts,tsx}', 'src/**/*.d.ts'],
        // lcov é o formato que o SonarCloud lê para mostrar a cobertura.
        reporter: ['text', 'html', 'lcov'],
        // 100% é o que o projeto já tem: código novo sem teste reprova o CI. Cobertura não
        // prova que o teste é bom (ver docs/auditoria-2026-10.md), só que o código foi exercitado.
        thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 }
      }
    }
  };
});
