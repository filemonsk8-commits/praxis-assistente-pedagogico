# PRAXIS — Assistente Pedagógico

Aplicativo web progressivo (PWA) para apoiar a organização de avaliações e, nas próximas etapas, a preparação de lançamentos no SIAP.

## Publicação no GitHub Pages

1. Abra **Settings → Pages** neste repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

Endereço esperado: https://filemonsk8-commits.github.io/praxis-assistente-pedagogico/

## Estado inicial

- Interface responsiva para computador, tablet e celular.
- Estrutura PWA com manifesto, ícone e service worker.
- Importação local de texto/CSV/TSV e prévia dos registros.
- Nenhum dado importado é enviado a um servidor.
- A integração com o SIAP ainda não está ativa nesta versão.

## Próximas etapas

1. Validar a leitura de formatos reais do EvalBee e planilhas.
2. Desenvolver o componente de integração com o SIAP, compatível com navegadores suportados.
3. Mapear estudantes na ordem real da turma e pular somente linhas sem campo editável.
4. Preparar o lançamento sem acionar o botão oficial de salvar.
5. Testar em Firefox Android, computador e demais navegadores-alvo.

**Segurança:** não armazene senhas do SIAP no aplicativo. O usuário deve autenticar-se diretamente no portal oficial.


## Conector SIAP (primeira etapa)

A pasta [integracao](./integracao) contém o conector de navegador para abrir o PRAXIS dentro do SIAP e ler a estrutura da página localmente. Esta primeira etapa é **somente leitura**: não digita notas, não altera frequência e não salva lançamentos. Consulte [as instruções de instalação](./integracao/README.md).
