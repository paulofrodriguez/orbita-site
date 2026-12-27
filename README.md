# Site do Órbita

Página de divulgação e download do Órbita. É HTML, CSS e JavaScript puros, sem etapa de build: abra `index.html` no navegador para ver.

## Trocar a versão do download

1. Crie uma release neste repositório com o instalador anexado:

   ```powershell
   gh release create v0.1.14 "..\orbita\release\Orbita-Setup-0.1.14.exe" --title "Órbita 0.1.14"
   ```

2. Na seção `baixar` de `index.html`, atualize o link, a versão, o tamanho e o SHA-256.

O instalador fica na release, e não no repositório, porque passa do limite de 100 MB por arquivo do GitHub.

## Imagens

- `assets/telas/`: imagens e gravação da interface real da versão 0.1.13, com jogos fictícios no lugar da biblioteca.
- `assets/jogos/`: artes criadas para o catálogo fictício do Órbita. Não use capas de jogos comerciais aqui.
- `assets/fontes/`: Red Hat Display e Red Hat Text, sob a SIL Open Font License.
- `temas.js`: nomes e cores copiados do catálogo de temas do aplicativo.
