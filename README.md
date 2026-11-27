# larces-urna

Execute `npm run dev`. A apuração também funciona com `npm run build`
seguido de `npm run preview`. O servidor precisa de acesso de escrita ao projeto.

Abra `src/data/apuracao/resultado.json` para consultar o total de cada candidato
por categoria. O arquivo é criado na primeira votação concluída. Só a
confirmação da última categoria grava a cédula, e votos em branco deixam os
totais dos candidatos intactos.
