### ⚠️ Alertas de Orçamento de Performance (Modo Observação)

**Modo**: `warn` | **Data**: 2026-12-03T00:20:12.629Z | **Baseline**: 2026-10-19T23:51:11.991Z

#### Resumo de Métricas

| Métrica | Atual (Bruto) | Atual (Gzip) | Orçamento Máximo | Status |
| :--- | :--- | :--- | :--- | :---: |
| JS Inicial | 1.03 MB | 328.93 kB | 322.27 kB gzip | ⚠️ |
| JS Total | 1.03 MB | 328.93 kB | 341.80 kB gzip | ✅ |
| CSS Total | 53.54 kB | 9.52 kB | 14.65 kB gzip | ✅ |

#### Violações / Avisos Identificados

- ⚠️ **JavaScript Inicial (Bruto)**: JavaScript Inicial (Bruto): 1.03 MB excede o orçamento de 1.00 MB.
- ⚠️ **JavaScript Inicial (Gzip)**: JavaScript Inicial (Gzip): 328.93 kB excede o orçamento de 322.27 kB.
- ⚠️ **Crescimento de JavaScript Total**: Crescimento de 22.5% excede o limite máximo permitido de 15%.

#### Comparação de Assets Principais

| Asset | Categoria | Tamanho Atual | Baseline | Diferença | Variação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Iosevka-Bold.ttc` | font | 17.08 MB | 17.08 MB | 0 B | 0% |
| `Iosevka-SemiBold-.ttc` | font | 16.98 MB | 16.98 MB | 0 B | 0% |
| `Iosevka-Regular.ttc` | font | 16.91 MB | 16.91 MB | 0 B | 0% |
| `Iosevka-Medium.ttc` | font | 16.37 MB | 16.37 MB | 0 B | 0% |
| `index.js` | js-entry | 328.93 kB | 273.72 kB | +55.21 kB | +22.5% |
| `MonaspaceNeonFrozen-SemiBold.ttf` | font | 302.61 kB | 302.61 kB | 0 B | 0% |
| `MonaspaceNeonFrozen-Medium.ttf` | font | 300.83 kB | 300.83 kB | 0 B | 0% |
| `MonaspaceNeonFrozen-Regular.ttf` | font | 298.86 kB | 298.86 kB | 0 B | 0% |
| `MonaspaceNeonFrozen-Bold-D.ttf` | font | 304.80 kB | 304.80 kB | 0 B | 0% |
| `Hack-Bold.ttf` | font | 149.32 kB | 149.32 kB | 0 B | 0% |
