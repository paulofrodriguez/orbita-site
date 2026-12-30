# Site do Órbita

Página de divulgação e download do Órbita. É HTML, CSS e JavaScript puros, sem etapa de build: abra `index.html` no navegador para ver.

## Trocar a versão do download

1. Crie uma release neste repositório com os cinco arquivos anexados, trocando o número da versão:

   ```powershell
   gh release create v0.1.19 (Get-ChildItem ..\orbita\release\Orbita-Setup-0.1.19.exe, ..\orbita\release\linux\*0.1.19*).FullName --title "Órbita 0.1.19" --notes-file notas.md
   ```

2. Em `index.html`, atualize a seção `novidades` e, na seção `baixar`, os links, a versão, os tamanhos, os comandos do Linux e os SHA-256.

Os instaladores ficam na release, e não no repositório, porque passam do limite de 100 MB por arquivo do GitHub.

## Ideias e problemas

A seção `ideias` leva às Discussions (ideias e votos) e às Issues (problemas) deste repositório. As duas precisam continuar ligadas em Settings.

## Imagens

- `assets/telas/`: imagens e gravação da interface real da versão 0.1.17, com jogos fictícios no lugar da biblioteca.
- `assets/jogos/`: artes criadas para o catálogo fictício do Órbita. Não use capas de jogos comerciais aqui.
- `assets/fontes/`: Red Hat Display e Red Hat Text, sob a SIL Open Font License.
- `temas.js`: nomes e cores copiados do catálogo de temas do aplicativo.
