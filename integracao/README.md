# PRAXIS — Conector do SIAP

O conector é uma ponte pequena entre o SIAP e o aplicativo PRAXIS. A interface de trabalho não fica dentro do SIAP: ao clicar em **Abrir PRAXIS**, o aplicativo abre em uma nova aba.

## Instalação
- Chrome/Edge: `chrome://extensions` ou `edge://extensions` → Modo do desenvolvedor → Carregar sem compactação → selecionar esta pasta.
- Firefox: `about:debugging#/runtime/this-firefox` → Carregar extensão temporária → selecionar `manifest.json`.

## Funcionamento
- Lê colunas `.listaDeNotas` e itens `.item`, inclusive em frames acessíveis.
- Preserva a posição original de cada aluno.
- Pula posições sem campo de nota.
- Interrompe se encontrar campos ambíguos, indisponíveis ou situações inconsistentes.
- Preenche apenas campos de atividade selecionados no aplicativo.

Não marca frequência, não altera situação de transferência e não aciona o botão oficial Salvar. O professor confere e salva no SIAP.
