# AImaginar — Estúdio Criativo 2D & 3D Local (v1.0)

Protótipo funcional de uma aplicação web local pensada para apoiar fluxos criativos de gráfica, reunindo geração de imagem 2D e conversão de imagens em modelos 3D (`.GLB` e `.STL`) prontos para preparação em slicer.

> **Nota de transparência:** A conceção, direção de prompts técnicos, organização da interface, redação do guia passo a passo e termos de uso foram desenvolvidos por mim com apoio de assistentes de código com IA na integração técnica (React e Python). Os motores de IA open-source executados localmente mantêm as respetivas licenças originais.

## O que a v1.0 já faz

- **Estúdio 2D:** geração local de imagens com seleção de estilo artístico, formato (`1:1`, `16:9`, `9:16`), quantidade por geração, galeria uniforme e visualizador em modal (*lightbox*) com proporção real, navegação entre imagens e descarga direta.
- **Estúdio 3D (`Hunyuan3D-2mini` local):** conversão de imagem de referência (PNG/JPG) em malha 3D com ajuste de altura final em milímetros, passos de qualidade, resolução da malha e limpeza automática (`trimesh`).
- **Inspeção e exportação:** preview interativo com controlo de cor (incluindo cor livre), zoom, rotação e reposição de vista, métricas da malha (tempo, polígonos, dimensões e estado *watertight*), opção de suavização/redução com restauro da malha base e exportação em `.GLB` e `.STL`.
- **Experiência para utilizadores não técnicos:** guia interativo passo a passo integrado (incluindo alerta para detalhes muito finos em peças pequenas) e modal de Termos de Uso & Privacidade (processamento local offline).

## Capturas de ecrã

![Estúdio 2D — Galeria](./docs/01-estudio-2d-galeria.png)
![Estúdio 2D — Visualizador em proporção real](./docs/02-estudio-2d-lightbox.png)
![Estúdio 3D — Modelo e métricas da malha](./docs/03-estudio-3d-modelo.png)
![Guia interativo passo a passo](./docs/04-guia-interativo.png)
![Termos de Uso e Privacidade](./docs/05-termos-privacidade.png)

## Notas sobre execução local

Este repositório reúne a interface (`studio-ia/`), o servidor local (`server.py`), o adaptador 3D (`server_3d.py`) e os scripts de arranque Windows. Os motores pesados (`Fooocus` e `Hunyuan3D-2`), modelos e ambientes virtuais não estão incluídos por tamanho e licenciamento — os caminhos em `server.py` e nos scripts `.bat` apontam para uma instalação local em `C:\AImaginar\`.

## Tecnologias e ferramentas no projeto

- HTML5, CSS3 e integração assistida por IA (React / Vite e back-end local Python)
- Motores e bibliotecas locais: `Hunyuan3D-2mini`, `trimesh`
- Fluxo local 2D / edição avançada prevista: Fooocus / ComfyUI

## Próximos passos (Roadmap)

- [ ] Integração aprofundada da interface do Fooocus (FaceSwap, Inpaint/Outpaint)
- [ ] Selo fixo de proporção nas miniaturas do Estúdio 2D
- [ ] Uniformização de pequenos detalhes visuais e de rótulos (PT-PT)

## Autor

**Matheus Bernardino** — Estudante de Full Stack Web Development  
GitHub: https://github.com/matheusbernardino-dev
