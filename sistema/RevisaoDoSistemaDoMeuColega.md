# Revisão do Sistema de Vinicius Resende Barbosa (vrb@cin.ufpe.br)

## Revisão do Sistema

**O sistema está funcionando com as funcionalidades solicitadas?**

- ✅ O código funciona perfeitamente e todas as funcionalidades solicitadas foram implementadas com sucesso.

**Quais os problemas de qualidade do código e dos testes?**

- A arquitetura adotada possui um formato mais monolítico; o código poderia ser mais desacoplado, o que facilitaria manutenções futuras.
- A organização dos testes poderia ser otimizada. Uma alternativa seria unificar os arquivos de teste, agrupando tanto os testes E2E (ponta a ponta) quanto os unitários em uma estrutura mais centralizada.

**Como a funcionalidade e a qualidade desse sistema pode ser comparada com as do seu sistema?**

- O sistema do Vinicius está com todas as features funcionando perfeitamente, enquanto no meu projeto eu não consegui fazer todas as funcionalidades rodarem.
- O projeto dele possui uma cobertura de testes muito maior que a minha, o que claramente ajudou a encontrar e mitigar possíveis bugs durante o desenvolvimento.
- Por outro lado, o meu backend foi construído de forma mais desacoplada em comparação ao modelo monolítico dele, o que na minha visão ajuda mais na manutenção e escalabilidade do sistema a longo prazo.

## Revisão do Histórico de Desenvolvimento

**Estratégias de interação utilizadas**

- O histórico demonstra um processo altamente iterativo. Houve um grande volume de interações segmentadas, focando em resolver problemas específicos passo a passo.
- O uso de testes parece ter guiado as interações, pedindo ao agente para criar ou ajustar o código com base na aprovação dos testes.

**Situações em que o agente funcionou melhor ou pior**

- ✅ Funcionou melhor em:
    - Geração de testes abrangentes e na construção de um fluxo de código que atenda aos requisitos funcionais diretos, garantindo a entrega de um sistema 100% funcional.
- ❌ Funcionou pior em:
    - Pensamento arquitetural de longo prazo. O agente focou em fazer o código funcionar rapidamente (gerando um monólito) em vez de sugerir e implementar uma estrutura altamente desacoplada desde o início.

**Tipos de problemas observados**

- A alta dependência de iterações contínuas sugere que o agente precisava de correções frequentes de rota para alinhar a lógica complexa de negócios com a aprovação dos testes.

**Avaliação geral da utilidade do agente no desenvolvimento**

- O agente se provou uma ferramenta extremamente capaz e útil, permitindo a entrega de um sistema completo, totalmente funcional e com uma robusta suíte de testes, cumprindo todos os requisitos exigidos.

**Comparação com a sua experiência de uso do agente**

- Minha experiência com o agente foi um pouco mais reduzida devido a imprevistos que limitaram meu tempo de desenvolvimento. Consegui construir um sistema bem complexo em cerca de 6 horas sem escrever nenhuma linha de código manualmente, o que considero um resultado muito agradável.
- Notei uma diferença clara no uso dos prompts: quando eu inseria um prompt muito grande, o agente tentava fazer muita coisa ao mesmo tempo e acabava não concluindo nada. Descobri que usar prompts menores era a solução para resolver os problemas deixados pelos prompts maiores.
- Acredito que, se eu tivesse conseguido dedicar mais horas, conseguiria entregar algo bem mais próximo do nível de completude do Vinicius. Minha avaliação geral foi positiva; tudo se resolveu bem no final e pretendo experimentar mais com a ferramenta no futuro.
