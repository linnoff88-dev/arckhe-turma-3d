# CLAUDE.md — turma-3d

- Baixou o kit? Trabalhe na sua cópia, com o seu próprio git. Não é preciso publicar nada para fazer um episódio.
- Só para quem mantém `linnoff88-dev/turma-3d`: autor dos commits `linnoff88-dev`, publicar = git push.
- **motor/ não conhece história nenhuma.** Tudo que é do episódio mora em `episodios/<nome>/` (`roteiro.json` = falas, `episodio.js` = tomadas). `bash testes/rodar.sh <ep>` confere.
- Tudo é conta pura de `t`: nada de `Math.random()`, relógio ou estado acumulado entre quadros (use `sorte(n)` de `motor/oficina.js`).
- Tomada presa à fala, nunca a segundo fixo: `'04:açúcar'`, `'06@0.5'`. Assim a voz nova não desmonta o corte.
- Pose, rosto, cômodo ou objeto novo entra no motor de forma genérica (serve para qualquer episódio) e ganha uma linha no README.
- Mudou o fluxo → atualizar "O processo, do início ao fim" do README e o PLAYBOOK.md no mesmo commit.
- Portões: roteiro + lista de tomadas aprovados antes de voz e render; folha de quadros (`render.mjs <ep> --folha tomadas`) antes do render completo; `testes/rodar.sh` tudo ok; revisor independente antes de publicar.
- Voz e render pesados passam pela fila de vaga da máquina quando houver uma.
