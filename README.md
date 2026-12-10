# Jumbi (준비)

*Jumbi* é "preparar" em coreano: a voz de comando que abre toda aula e todo poom-se.

App de celular (Android) para planejar as aulas de Taekwondo por **escola → turma → alunos/faixas**, até os exames de faixa de julho e dezembro.

## Como instalar no celular

Há dois jeitos, escolha um:

**APK (app Android de verdade)**
1. No celular, abra a página de downloads do repositório: `…/releases/tag/apk`.
2. Toque em **Jumbi.apk**. O Android vai pedir para permitir instalar apps "desta fonte" (Chrome ou Arquivos). Permita só para esse caso.
3. Toque em **Instalar**. Quando sair versão nova, baixe de novo e instale por cima: os dados continuam.

**Pelo navegador (PWA)**
1. Abra o link do app no **Chrome** do Android.
2. Toque em **"Instalar app"** (aparece na tela Início) ou no menu ⋮ → **"Adicionar à tela inicial"**.
3. Ele ganha ícone, abre em tela cheia, funciona **sem internet** e se atualiza sozinho.

Os dados (escolas, turmas, alunos, registros) ficam **só no celular**, e o APK e o app do navegador guardam dados **separados**. Para passar de um para o outro, ou para outro celular, use *Mais → Backup*.

## Como funciona o cronograma

- Cada turma tem os dias da semana dela. O app monta todas as aulas até o próximo exame, pulando feriados (nacionais e 20/09 RS) e férias.
- Seis categorias se revezam: Técnica, Poom-se, Luta, Circuito/Condicionamento, Alongamento e Jogos, mais Simulado perto do exame. A mesma categoria nunca se repete em duas aulas seguidas, e nenhuma passa mais de 8 a 10 aulas sem aparecer.
- Fases:
  - **Base:** começo do ciclo.
  - **Desenvolvimento:** meio do ciclo.
  - **Reta final:** últimas 4 semanas, com mais poom-se e técnica do exame, simulado uns 12 dias antes e revisão na última aula.
- "Próxima aula = X", dividir a turma, focos por faixa e as avaliações opcionais "como foram" reorganizam o resto sozinhos. O que já passou não muda.
- Regra do exame:
  - Branca a laranja (10º ao 7º gub): o examinador pode mostrar a técnica.
  - Do verde claro para cima: o aluno decora os nomes, e o exame cobra só chutes, poom-se, quebramento e luta.

## Para publicar uma versão nova

1. Aumente o número em `sw.js` (`const VERSAO = 'tkd-v2'`), senão quem usa pelo navegador continua com a versão guardada.
2. Envie para o GitHub (`main`):
   - O site atualiza sozinho (GitHub Pages).
   - O APK novo é gerado em uns 5 minutos pelo GitHub Actions (`.github/workflows/apk.yml`) e aparece na página de downloads.

## Mandar um recado para quem usa o app

Os recados são as **issues** deste repositório no GitHub. Toda issue **aberta** criada pela conta do administrador (DiogoLdS) aparece no app de todo mundo: no início, em Mais → Recados e com um pontinho vermelho na aba Mais.

1. No GitHub (site ou app do celular), abra o repositório **cronograma-tkd** → **Issues** → **New issue**.
2. **Título** = o título do recado. **Texto** = a mensagem. Links viram clicáveis e `**assim**` fica em negrito.
3. Para mandar uma **data de exame**, coloque uma linha assim no texto:
   `Exame: 09/07/2027 Exame de julho 2027`
   No app aparece o botão **Colocar no app**. Se já existir um exame provisório no mesmo mês, ele é corrigido para a data nova.
4. **Submit new issue**. O recado chega quando o app abre com internet (o app confere no máximo a cada 3 horas).

Para tirar um recado do ar, é só **fechar** a issue (Close issue).

## Estrutura

- **App instalável (PWA), sem build:** `index.html`, `manifest.webmanifest`, `sw.js`, `css/app.css`.
- **Lógica:**
  - `js/app.js`: telas.
  - `js/planejador.js`: motor do cronograma.
  - `js/classificador.js`: entende a aula descrita em texto livre.
- **Componentes visuais:**
  - `js/ui.js`: ícones desenhados, carimbos das categorias, faixas desenhadas e folhas que sobem.
  - `js/timer.js`: cronômetro.
  - `js/perguntas.js`: perguntas que o app faz sobre os alunos e o que cada resposta muda.
  - `js/recados.js`: recados do administrador (issues do GitHub).
  - `js/atualizacao.js`: aviso de versão nova do APK.
- **Dados:**
  - `js/data/curriculo.js`: currículo do PDF por faixa.
  - `js/data/poomse.js`: sequências dos poom-ses.
  - `js/data/aulas.js`: biblioteca de aulas.
- **APK (Capacitor 9):**
  - `package.json`, `capacitor.config.json`.
  - `apk/assets`: ícone e tela de abertura.
  - `apk/ajustar-android.mjs`: número da versão e cor da tela de abertura.
  - `apk/debug.keystore`: assinatura fixa, para as atualizações instalarem por cima.
