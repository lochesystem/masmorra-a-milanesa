# Masmorra à Milanesa · A última mesa

## Talentos da Cida · 0.5.0

Na campanha, a primeira derrota de cada fase por expedição rende um ponto para a árvore de talentos. As compras ficam neste navegador e entram em vigor ao reiniciar um andar ou iniciar outra expedição. A partir da segunda fase, a derrota também guarda uma cópia do início do andar no portal do menu. O portal é substituído na próxima derrota a partir da fase 2 e fechado ao vencer a campanha.

Novos mapas usam grades de 19, 23 e 27 casas de lado, com 2, 3 e 4 emboscadas ocultas por ato. Cada andar sorteia no máximo um baú especial (30% de maré, 8% vigiado). Baús comuns têm 8% de chance de oferecer carta rara. O painel de exploração reage à descoberta do portão e dos mecanismos. Mapas salvos mantêm sua geometria até o próximo andar.

Execute `node validate.cjs` para verificar a geração de 9.000 labirintos.

## A última mesa · 0.4.5

[História da campanha, com spoilers](HISTORIA.md) · O Caderno acompanha a missão de Nica. As fases 3 e 6 sorteiam dois guardiões diferentes entre onze. O Chef Mil-Folhas fica reservado à fase 9. Execute `node validate-story.cjs` para testar o sorteio, os diálogos e a migração.

## Ajudantes dos chefes · 0.3.3

A Duquesa da Pressão recebe guarda de Gorgonzaldo e apoio de Malaguetão. Dom Cebolino reduz o próximo golpe da Nica enquanto Alcachop ataca ao lado do Doutor Carimbo. Coco César e Jerimuniz alternam defesa, ataque e enfraquecimento na luta contra o Chef Mil-Folhas.

Os ajudantes podem ser alvos das cartas e seus ataques podem ser aparados. Se um cair na rodada 1, fica fora das rodadas 2 e 3 e volta na 4. Eles não dão ingredientes. Vencer o chefe encerra o combate e cancela os retornos.

## Trilha da expedição

Cada andar da campanha tem um tema instrumental em loop. O jogo carrega a faixa quando a visita começa e retoma a reprodução após os encontros. O mapa indica o nome do tema e a próxima fase com chefe. A coroa marca o duelo, Nica sinaliza a posição e o selo verde confirma a conclusão. As encomendas usam apenas as fases da própria rota.

## Iluminação

Em Opções, o botão Luz alterna entre Auto, Leve, Média, Alta e Clássica. A mudança afeta as nove fases, o combate e as estações de preparo e compra. Clássica recupera a iluminação de 0.2.9. O módulo lights.js define a paleta de cada ambiente, os pontos luminosos, o brilho dos golpes, o aparo e as partículas. Auto começa em Média e reduz para Leve se detectar lentidão persistente em movimento, até reconstruir a fase. Leve limita a largura interna a 768 pixels, desliga o relevo e as partículas e usa duas luzes de parede. Média usa três luzes e Alta usa quatro. O controle de movimento reduzido do sistema desativa as partículas e a oscilação do shader.

O módulo pantry.js usa a arte original, variação de luminância para simular relevo, sombras de contato aproximadas e halos nas tochas. As texturas e a geometria do labirinto continuam compartilhadas entre os modos. Para testar os fontes, execute python -m http.server 8000 nesta pasta e abra http://localhost:8000 no navegador.

## Campanha

Ao escolher Jogar pela primeira vez neste navegador, aceite o convite da Nica ou pule direto para a campanha. No menu inicial, escolha Como jogar e Aprender com a Nica para repetir o treino. Use Pular treino, B ou Esc a qualquer momento. O treino de revisão volta ao menu. Na primeira partida, o fim ou a saída do treino leva ao prólogo.

As 37 etapas usam uma sala de prática com um caminho fixo e um inimigo com vida reduzida. Toque na área marcada ou pressione A, Enter ou Espaço. Toque no balão para revelar a frase inteira. O aparo e a faixa dourada esperam pelo jogador apenas na aula. A voz da Nica segue o volume de Vozes em Opções. A preferência do convite usa milanesa.tutorial.nica e o treino não salva sobre a expedição.

Cada cenário usa seis imagens hallN-K.webp, com N de 0 a 8. K de 0 a 3 representa as paredes, 4 o piso e 5 o teto. Em corridors.js, a semente determina a posição dos painéis sem alterar as recompensas da campanha. As estruturas compartilham geometrias instanciadas. O capítulo seleciona pilares, travessas, acabamentos, luz e névoa.

## Recursos da campanha

A abertura da Twin Tails pode ser pulada. Na masmorra, Nica leva uma lamparina e uma frigideira. Na arena, uma panela protege a mão esquerda. O botão de aparo mantém a janela de tempo anterior.

Entre os andares, alterne cartas entre o baralho e a reserva. O limite mínimo é de oito cartas com pelo menos um ataque. Frigideira e Avental começam na reserva. A expedição salva a seleção e permite desfazer as alterações até a entrada no próximo andar.

As seis famílias de ingredientes formam 21 duplas, contando repetições. As receitas indicam se é preciso mexer três vezes ou tirar do fogo. A marmita e o caderno guardam a arte do prato. Os caldos de partidas antigas mantêm o efeito original.

Na abertura, um tomate invade o corredor e esbarra na placa. As animações respeitam a preferência de movimento reduzido.

Nas cenas da história, as palavras aparecem com a cadência da fala. Toque no texto ou use Mostrar para completar a frase. Avançar passa à próxima fala. Auto espera pela leitura e para nas escolhas. Em Opções, Vozes ajusta os sons dos personagens separadamente da música e dos efeitos. As rubricas e os bilhetes ficam em silêncio.

Para acrescentar um personagem, associe o nome usado no roteiro a um perfil em chatter.js. Cada perfil escolhe grupos de sílabas, altura, duração e filtro. O sorteio por frase é independente do gerador da masmorra.

Nas telas de toque, segure o analógico para avançar ou recuar e mova para os lados para girar 90°. A caminhada contínua para antes de uma interação. Solte e avance de novo ou use o botão de ação. Para interagir com algo atrás de você, vire primeiro. Em Opções, alterne entre analógico automático, ligado e desligado. No automático, conectar um controle físico oculta o analógico.


O último passo no corredor se conecta à entrada dos inimigos. A escolha de prato fica na arena e encontros comuns começam diretamente quando a marmita está vazia. Alhozé e Sir Cascudo preparam suas poses durante as ações. O jogo respeita a preferência de movimento reduzido nas transições.


Coco César e Jerimuniz perdem a defesa com Pancada ou Rolo. Espetinho remove as três camadas de Dom Cebolino e atravessa o desvio de Alcachop após a primeira espetada. Ataque Malaguetão para esfriar seu golpe. Gorgonzaldo protege o aliado nos turnos ímpares. Contra-ataques atravessam essas defesas naturais, mas respeitam a guarda temporária.

A Casquinha renova a guarda, o Pato fortalece o primeiro ataque de cada turno e o Espetinho melhora os contra-ataques. Terrine e Risoto têm duração limitada. Confira o efeito de cada prato no Caderno.

A Máquina de sobras troca uma parte por 12 moedas, uma carta Rolo ou um Risoto perfeito. Escolha o prêmio e gire os canos com toque ou A até o vapor chegar à saída. Dica marca a próxima peça. Sair antes da conexão preserva a parte e permite voltar. Cada máquina só entrega um prêmio.


Os inimigos comuns começam com 28 a 38 PV e ganham 2 PV por andar. Elites têm de 46 a 98 PV. Os chefes têm 96, 132 e 174 PV. Combates salvos preservam a vida atual e máxima até o próximo encontro.

Sirva a raiz com `python -m http.server 8080`. Abra http://localhost:8080. A versão clássica usa outro espaço de salvamento. Ao baixar um HTML avulso o navegador pode associar o progresso ao caminho local daquele arquivo.

### Jogar

- Na história, A ou Enter avança. Pular preserva a escolha da lembrança. O treino inicial é opcional.
- O mapa registra os pontos vistos no corredor. A chave de cobre é coletada ao avançar até ela. No mapa, ◆ indica o dispositivo e ♜ o portão. Conclua os dispositivos e aproxime-se do portão para enfrentar o elite. ▲ indica risco e Y alterna o ciclo. Select abre o mapa. RT abre o treino.
- A barra no canto inferior direito e o brilho do projétil sinalizam a hora de aparar. Use A, Espaço ou toque em qualquer ponto da área de combate. A sequência inteira devolve o golpe sem consumir cartas. Pressão ambiental exige Guarda. Start pausa durante o voo. Em Opções, ative Aparo fácil para ampliar a janela de 110 para 154 ms.
- Após o final, abra Encomendas no menu. Cada entrega sorteia novos mapas e usa um salvamento separado da campanha. Há uma entrega ativa por vez.

### Continuidade

O jantar de Mil-Folhas termina nesta história. A próxima aventura pode começar com a carta entregue no cais. O restaurante funciona como ponto de partida. Cida mantém a feira e passa a receber encomendas de outras regiões.

Para acrescentar um contrato, registre um ID estável e uma rota de IDs em `orders` no módulo campaign.js. Defina uma abertura e um final. A rota ativa fica gravada na partida. Para acrescentar uma região, preserve a ordem dos IDs existentes e adicione o registro em world.js. Atualize a arte da arena, as falas de entrada e saída em story.js, as regras do dispositivo em campaign.js e os padrões, ingredientes e PV em defense.js. Não recicle índices de monstros. Para uma campanha independente, defina a rota explicitamente em campaignStart e separe sua chave de progresso. Antes de publicar uma expansão, versionar os catálogos para migrar partidas antigas.

### Verificação

Execute `node validate.cjs` para gerar mil sementes por região e checar acesso a dispositivos, fogão e vizinhança do portão, repetibilidade e variação de plantas. Os testes de combate em Chromium usaram controle simulado e cenários acelerados com um baralho preparado. As transições das nove regiões e o acesso a uma encomenda foram verificados com vitórias simuladas.

### Escopo da prévia

Cada área tem cenário de combate, tonalidade, elite e objetivo próprios. Os corredores mantêm a grade de navegação e variam a arquitetura e os materiais por andar. Os perigos seguem o ciclo de esperar e avançar. As rotas ainda não garantem uma quantidade mínima de lutas comuns. Os inimigos novos usam ilustrações com animação por código e as famílias culinárias existentes. A trilha e os minigames aproveitam a edição anterior. A calibração em controle físico e partidas completas ainda está pendente.

Licenças de Three.js e Alegreya em LICENSE-three e LICENSE-font.

## Tesouros e segunda forma · 0.4.0

Inicie uma expedição para gerar os novos desvios. Fora do tutorial, use o ícone da frigideira ou LT durante a exploração para ver seu equipamento. A aba Aparências mantém os acabamentos descobertos neste navegador. A habilidade vem da frigideira equipada na expedição.

Ao chegar à metade da vida, cada chefe revela sua segunda forma. Observe os intervalos entre os golpes. Os ataques em área continuam exigindo guarda.

Abra index.html através de um servidor estático. Execute `node validate.cjs` para verificar a geração dos mapas. A direção de arte e as metas de teste estão em DIRECAO-040.md.

## Minha build · 0.4.3

Toque em Build durante a exploração ou abra Caderno → Minha build na batalha. No controle, LT abre as frigideiras e dá acesso a Minha build. Navegue com esquerda e direita, confirme com A e role com cima e baixo. O resumo considera a habilidade equipada mesmo com outra aparência aplicada. Cartas separa o baralho da reserva e indica bônus fixos de equipamento. Mochila agrupa ingredientes e refeições. Coleção separa equipamentos da expedição e visuais salvos neste navegador.
