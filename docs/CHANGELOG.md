# [1.27.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.26.0...v1.27.0) (2026-12-10)


### Features

* **http:** adicionar suporte a proxy cors configuravel e diagnostico de erro cors ([cb417dd](https://github.com/eusouanderson/Trex-Http-Client/commit/cb417dd8bb557bb4524d33aa89fb5da8dabc1dd1))

# [1.26.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.25.0...v1.26.0) (2026-12-04)


### Bug Fixes

* **environments:** remover fundo ofuscado do drawer de variaveis para manter requisicao visivel ([cb9074e](https://github.com/eusouanderson/Trex-Http-Client/commit/cb9074ee8e1143f3936ec21a63bcabf799c53ea2))


### Features

* **collections:** adicionar importacao por pasta ou arquivo com suporte a collections e environments ([bcd845b](https://github.com/eusouanderson/Trex-Http-Client/commit/bcd845b8eb3435fc886ce8682eaa3c0cbcb9c779))

# [1.25.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.24.0...v1.25.0) (2026-12-04)


### Features

* **collections:** importar scripts de teste dos endpoints de collections postman ([2028740](https://github.com/eusouanderson/Trex-Http-Client/commit/202874063f70a14ae75369de9d45fedf82a6a42e))

# [1.24.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.23.0...v1.24.0) (2026-12-02)


### Bug Fixes

* **theme:** usar variaveis CSS nos modais de ambiente e preparar sync de tema ([43a52f8](https://github.com/eusouanderson/Trex-Http-Client/commit/43a52f816605295891bda78a2abb3ff6e580139a))


### Features

* **collections:** implementar configuracao e heranca de autenticacao estilo postman ([9a3a321](https://github.com/eusouanderson/Trex-Http-Client/commit/9a3a32196600ec678985415d53a4e84d753bc895))

# [1.23.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.22.2...v1.23.0) (2026-12-02)


### Features

* **environments:** adicionar drawer rápido de variáveis e refinar seletor de ambiente ([8b1eeb5](https://github.com/eusouanderson/Trex-Http-Client/commit/8b1eeb567410697304b11f0529d2251a5059da99))
* **request:** adicionar gerador e visualizador de cURL no cabeçalho ([cdf6541](https://github.com/eusouanderson/Trex-Http-Client/commit/cdf6541f8058f287f4468e2907f72b33a8040987))

## [1.22.2](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.22.1...v1.22.2) (2026-12-02)


### Bug Fixes

* **request:** resolver variaveis de ambiente no body da requisicao ([11961b4](https://github.com/eusouanderson/Trex-Http-Client/commit/11961b41614a4580ac71f3ab35bca28b4f022c35))

## [1.22.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.22.0...v1.22.1) (2026-11-30)


### Refactoring

* **ui:** padronizar ícones da aplicação com lucide-vue-next ([361a72a](https://github.com/eusouanderson/Trex-Http-Client/commit/361a72a7bd588440ce7b53bd0ce06df4fb811ea9))

# [1.22.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.21.0...v1.22.0) (2026-11-30)


### Features

* **environments:** implementar importação e exportação de environments do Postman e Trex ([27ec9f0](https://github.com/eusouanderson/Trex-Http-Client/commit/27ec9f071c6f3c6759f5eb43db0b4dbbd84b500f)), closes [#52](https://github.com/eusouanderson/Trex-Http-Client/issues/52)

# [1.21.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.20.1...v1.21.0) (2026-10-30)


### Features

* **e2e:** implementar suite completa de testes ponta a ponta com playwright e page objects ([860bc6a](https://github.com/eusouanderson/Trex-Http-Client/commit/860bc6ad7e7a7a9f776379965e8f472ffe30f6dd))

## [1.20.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.20.0...v1.20.1) (2026-10-29)


### Bug Fixes

* **ci:** declarar campo packages no pnpm-workspace para compatibilidade com pnpm 9 ([d3c86ab](https://github.com/eusouanderson/Trex-Http-Client/commit/d3c86abb4043289538d05e88d88d5c54024e9d11))
* **security:** atualizar vite e configurar overrides para mitigar vulnerabilidades do dependabot ([2c8757f](https://github.com/eusouanderson/Trex-Http-Client/commit/2c8757f9bedfabb4ad08f8fcc6105d1b2256eb98))

# [1.20.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.19.0...v1.20.0) (2026-10-28)


### Features

* **response:** implementar comparador de diff de respostas e alternancia de paineis ([45449e0](https://github.com/eusouanderson/Trex-Http-Client/commit/45449e085a4052750c528be1d4402f48258a99dd))

# [1.19.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.18.0...v1.19.0) (2026-10-28)


### Features

* **endpoints:** adicionar endpoints proprios de demonstracao e isolamento de resposta por aba ([5ca70fd](https://github.com/eusouanderson/Trex-Http-Client/commit/5ca70fd32989cf95957d98b1bfde731b5a0f3d21))
* **settings:** adicionar feedback de issues e ajustar dimensionamento da busca de atalhos ([1510535](https://github.com/eusouanderson/Trex-Http-Client/commit/15105351851833659dc3e77b2f5886fa9dbc9d27))

# [1.18.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.17.1...v1.18.0) (2026-10-28)


### Features

* **request:** implementar validacao preventiva e fallback de erros de requisicao ([c52bd30](https://github.com/eusouanderson/Trex-Http-Client/commit/c52bd3060aadc37a9d14bc9d96e982b55b9f6e02))

## [1.17.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.17.0...v1.17.1) (2026-10-26)


### Bug Fixes

* **ci:** sincronizar pnpm-lock.yaml com overrides de dependencias ([9f236e2](https://github.com/eusouanderson/Trex-Http-Client/commit/9f236e2ad477f4acb436b7b8080c7a5bf45a5369))
* **shortcuts:** exibir apenas atalho de forma discreta no tooltip ([95eec90](https://github.com/eusouanderson/Trex-Http-Client/commit/95eec90935528dd4001371171e509dfab845f63c))
* **shortcuts:** teleportar tooltip para o body com posicionamento fixo ([999a0f8](https://github.com/eusouanderson/Trex-Http-Client/commit/999a0f82355266aa880b5ad139fb461c4d6a8c60))

## [1.17.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.17.0...v1.17.1) (2026-10-26)


### Bug Fixes

* **shortcuts:** exibir apenas atalho de forma discreta no tooltip ([95eec90](https://github.com/eusouanderson/Trex-Http-Client/commit/95eec90935528dd4001371171e509dfab845f63c))
* **shortcuts:** teleportar tooltip para o body com posicionamento fixo ([999a0f8](https://github.com/eusouanderson/Trex-Http-Client/commit/999a0f82355266aa880b5ad139fb461c4d6a8c60))

# [1.17.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.16.1...v1.17.0) (2026-10-23)


### Features

* **shortcuts:** adicionar tooltips com atalhos de teclado nos botoes ([b504fee](https://github.com/eusouanderson/Trex-Http-Client/commit/b504fee95f25698ee785685409c9a897789b4281))

## [1.16.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.16.0...v1.16.1) (2026-10-23)


### Bug Fixes

* **shortcuts:** persistir requisicoes criadas e duplicadas via atalhos em colecoes ([#36](https://github.com/eusouanderson/Trex-Http-Client/issues/36)) ([d361d6d](https://github.com/eusouanderson/Trex-Http-Client/commit/d361d6d18cc92582fbd901251bc406209c4b5546))

# [1.16.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.15.0...v1.16.0) (2026-10-22)


### Features

* **shortcuts:** implementar sistema global de atalhos de teclado e paleta de comandos ([5b77363](https://github.com/eusouanderson/Trex-Http-Client/commit/5b77363f0d484f437f92ba4bef2bcf47c813d259))

# [1.15.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.14.0...v1.15.0) (2026-10-22)


### Features

* **docs:** implementar documentacao versionada historico de prs e metricas lighthouse ([b282c1a](https://github.com/eusouanderson/Trex-Http-Client/commit/b282c1a0dbb32e3e3b30b441b6b10626d84c115e))
* **pwa:** implementar notificacao controlada de atualizacao do service worker ([780e656](https://github.com/eusouanderson/Trex-Http-Client/commit/780e65613ae30da8558d0e550524201609bd5dbc))
* **ui:** implementar estilizacao reativa para modos de densidade visual confortavel e compacto ([1f5ae56](https://github.com/eusouanderson/Trex-Http-Client/commit/1f5ae56698887216bcf2ff43f8bc248b78c771e9))

# [1.14.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.13.0...v1.14.0) (2026-10-21)


### Features

* **layout:** implementar opcao de layout com paineis separados ([5c593df](https://github.com/eusouanderson/Trex-Http-Client/commit/5c593df2c17b28e70257eee6a54ad9fa7b47257e))

# [1.13.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.12.1...v1.13.0) (2026-10-21)


### Features

* **layout:** remover status pronto e mover gerenciamento de ambientes para configuracoes ([0c2f03e](https://github.com/eusouanderson/Trex-Http-Client/commit/0c2f03e247650afa88da2cfdc47ac6b3897b4e8c))

## [1.12.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.12.0...v1.12.1) (2026-10-20)


### Bug Fixes

* **collections:** unificar docs, limpar lockfiles, atualizar metricas lighthouse no readme e corrigir importacao de collections (closes [#16](https://github.com/eusouanderson/Trex-Http-Client/issues/16)) ([11152a7](https://github.com/eusouanderson/Trex-Http-Client/commit/11152a7588b104bcd198a10307c29cf5b1bb4125))

# [1.12.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.11.0...v1.12.0) (2026-10-20)


### Features

* **docs:** integrar metricas lighthouse, aprimorar acessibilidade e atualizar readme ([1053120](https://github.com/eusouanderson/Trex-Http-Client/commit/105312003521046aa5a7cc9ca9831441f69ac1ff))

# [1.11.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.10.0...v1.11.0) (2026-10-20)


### Features

* **perf:** implementar auditoria de bundle, orcamento e lighthouse ci ([32d1e40](https://github.com/eusouanderson/Trex-Http-Client/commit/32d1e4026de3c55f37120aceacd84d74ff6ccc53))

# [1.10.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.9.1...v1.10.0) (2026-10-19)


### Features

* **docs:** implementar documentacao automatica inteligente com typedoc e groq ([eac3462](https://github.com/eusouanderson/Trex-Http-Client/commit/eac34627087d290f208438b1954157f71f59cf5b))

## [1.9.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.9.0...v1.9.1) (2026-10-19)


### Bug Fixes

* **ci:** compatibilizar testes com tinypool 2.2 e estabilizar pipeline ([3a645b9](https://github.com/eusouanderson/Trex-Http-Client/commit/3a645b98f4b3dbc47d22e3a149ae406d8ef509ae))
* **icons:** mover icones para public e corrigir resolucao de base url em producao ([3749b38](https://github.com/eusouanderson/Trex-Http-Client/commit/3749b38bee6dd529aad66c4d5cc0dba6934c1a58))

# [1.9.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.8.0...v1.9.0) (2026-10-19)


### Features

* **settings:** adicionar selecao global de tipografia e organizacao de fontes ([9ec6255](https://github.com/eusouanderson/Trex-Http-Client/commit/9ec625582a210655b981c6c7cfed060aefe08748))

# [1.8.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.7.0...v1.8.0) (2026-10-19)


### Features

* **theme:** atualizar icones para dinossauros, ajustar contraste de strings e adicionar contribuidores ([7684190](https://github.com/eusouanderson/Trex-Http-Client/commit/76841907ba7663eb2f15e0eeb143ed2cecd89fe5))

# [1.7.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.6.0...v1.7.0) (2026-10-18)


### Features

* **collections:** adicionar menu de contexto e executor de colecoes ([e628c90](https://github.com/eusouanderson/Trex-Http-Client/commit/e628c90c8709fbe175c45dcdc16af79ab7409edc))

# [1.6.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.5.0...v1.6.0) (2026-10-17)


### Features

* **collections:** permitir reorganizar colecoes e requisicoes por drag and drop ([228e9d4](https://github.com/eusouanderson/Trex-Http-Client/commit/228e9d48734d163e0ead9d9204f00ce7f282f4b0))

# [1.5.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.4.0...v1.5.0) (2026-10-13)


### Features

* **request:** expandir assercoes numericas e catalogo de snippets de teste com tx ([7f6a146](https://github.com/eusouanderson/Trex-Http-Client/commit/7f6a146ce93305cc7d2afbd8aa25d1bacb4941ff))
* **request:** implementar scripts de testes e extracao de variaveis com tx e pm ([ea218bb](https://github.com/eusouanderson/Trex-Http-Client/commit/ea218bb18131342fbdf618ace487af464d806291))

# [1.4.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.3.2...v1.4.0) (2026-10-13)


### Bug Fixes

* **request:** ajustar clonagem reativa de auth sem proxies ([11463a1](https://github.com/eusouanderson/Trex-Http-Client/commit/11463a1c35b6913f808c1c46f9207ffc0132f066))
* **request:** persistir auth por requisicao e isolar estado entre abas ([a3d0dd6](https://github.com/eusouanderson/Trex-Http-Client/commit/a3d0dd6ed65af950ad7dc8eedc9118bf285d64b8))


### Features

* **security:** implementar sistema de autorizacao e gerenciamento de segredos ([bbfb3d9](https://github.com/eusouanderson/Trex-Http-Client/commit/bbfb3d98d8c5d93557d54edfda656c18505adaf2))
* **settings:** adicionar upload de tema json e organizacao de icones com persistencia ([a4e2de0](https://github.com/eusouanderson/Trex-Http-Client/commit/a4e2de070fb733801d026abd1d785e7334102e72))

## [1.3.2](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.3.1...v1.3.2) (2026-10-08)


### Bug Fixes

* **ui:** resolve dynamic paths for trex logo using vite base url ([5f56503](https://github.com/eusouanderson/Trex-Http-Client/commit/5f565039254d9ea1e7db834b78721dc8a223172f))

## [1.3.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.3.0...v1.3.1) (2026-10-08)


### Bug Fixes

* **code-editor:** remove mock duplicado do clipboard ([e74177e](https://github.com/eusouanderson/Trex-Http-Client/commit/e74177ee5f772709fc4ad0f60ddead2f8c089d42))

# [1.3.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.2.0...v1.3.0) (2026-10-08)


### Bug Fixes

* **collections:** resolve ESLint and TS errors using optional chaining in tests ([73e6f02](https://github.com/eusouanderson/Trex-Http-Client/commit/73e6f023307284fba7823caaa292b97e31125904))
* **collections:** resolve TS18048 undefined error in collection tree test ([cdca739](https://github.com/eusouanderson/Trex-Http-Client/commit/cdca739e9a613fe0e1045661be4a480d5ab4c8ae))
* **tests:** resolve coverage and compiler macro warnings ([fd523a0](https://github.com/eusouanderson/Trex-Http-Client/commit/fd523a08e79a78b5eeee5e7217d589edabc45a58))


### Features

* **collections:** importação de collections do postman com extração de body e parametros ([b41a5eb](https://github.com/eusouanderson/Trex-Http-Client/commit/b41a5eb3cf2467b7a3bbe30c56d6f37b6a590d3a))

# [1.2.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.1.0...v1.2.0) (2026-10-08)


### Bug Fixes

* ajuste no editor ([5cd4899](https://github.com/eusouanderson/Trex-Http-Client/commit/5cd4899e12ea4b95498d862aec3dd5571b5d59d2))
* **test:** use computed instead of ref for useClipboard mock ([6848711](https://github.com/eusouanderson/Trex-Http-Client/commit/6848711416b037791a3ab6a6e06833b79b8080b4))


### Features

* **editor:** add text selection support and copy to clipboard ([2695aba](https://github.com/eusouanderson/Trex-Http-Client/commit/2695aba6c36fc1b5048b64d3e22dbd8413ec28b9))
* **ui:** add animated TrexLogo component ([3505e62](https://github.com/eusouanderson/Trex-Http-Client/commit/3505e62b179784782d0202734fd3ee4648ab6d9d))
* **ui:** add animated TrexLogo component ([afee25c](https://github.com/eusouanderson/Trex-Http-Client/commit/afee25cc2376f9c35a9b80d742e1aa7058fa330a))

# [1.1.0](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.0.1...v1.1.0) (2026-10-07)


### Features

* icon / logo Trex ([7580d66](https://github.com/eusouanderson/Trex-Http-Client/commit/7580d662841e393571239d786c798cd3d1c97cb7))

## [1.0.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.0.0...v1.0.1) (2026-10-06)


### Bug Fixes

* make pwa icons relative to base url ([69bde5c](https://github.com/eusouanderson/Trex-Http-Client/commit/69bde5c00e35f4fdb33813bcdb329bea8698c77e))

# 1.0.0 (2026-10-06)


### Bug Fixes

* **tests:** unmount CodeEditor to prevent CodeMirror async update errors ([c2b684c](https://github.com/eusouanderson/Trex-Http-Client/commit/c2b684c7933d259f64ad45b2db68c4e9556ee7af))

## [1.0.1](https://github.com/eusouanderson/Trex-Http-Client/compare/v1.0.0...v1.0.1) (2026-10-06)


### Bug Fixes

* **ci:** add issues and pull-requests permissions for semantic release ([1251693](https://github.com/eusouanderson/Trex-Http-Client/commit/1251693e70d65d8a9c5338fefe289c619ddf2798))

# 1.0.0 (2026-10-06)


### Bug Fixes

* **ci:** remove pnpm-lock.yaml from .gitignore and track it ([15d1954](https://github.com/eusouanderson/Trex-Http-Client/commit/15d1954a828d3add6c8860418a670ae36cf37817))
* update node version to 22 for semantic-release and fix pwa theme persistence ([2411947](https://github.com/eusouanderson/Trex-Http-Client/commit/24119477441c43678c5cdd3c1fb79b4afd126714))


### Features

* **ci:** configure ci pipeline, semantic release, husky, and fix persistence bugs ([1ba71f7](https://github.com/eusouanderson/Trex-Http-Client/commit/1ba71f7415a1413eaaf8c14fa61e9b7e376dec1f))
* construção de novos temas ([5a2abbb](https://github.com/eusouanderson/Trex-Http-Client/commit/5a2abbbd485004d63107aef1e161855587a199fb))
* cria primeira parte do modulo http ([3d7d9b6](https://github.com/eusouanderson/Trex-Http-Client/commit/3d7d9b628cdcfcab899632f3648cc419b44f9b83))
* **editor:** adicionar busca global, temas jurassicos no json e scrollbars discretas ([4c9e498](https://github.com/eusouanderson/Trex-Http-Client/commit/4c9e498fe9e766e3d77b9579fdd9274d9bd08b75))
* persistencia de dados ([d4d2f37](https://github.com/eusouanderson/Trex-Http-Client/commit/d4d2f37c330554ae5b7112b8ca8e84a294db005d))
* **ui:** implementar layout com colecoes, abas e sincronizacao reativa ([38e26f1](https://github.com/eusouanderson/Trex-Http-Client/commit/38e26f1424a16a7dec8623c006e6bba41f47d8fe))
