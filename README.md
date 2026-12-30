# Masmorra à Milanesa · A última mesa
## Campanha 0.2.8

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

Cada área tem cenário de combate, tonalidade, elite e objetivo próprios. Os corredores compartilham a arquitetura de origem. Os perigos seguem o ciclo de esperar e avançar. As rotas ainda não garantem uma quantidade mínima de lutas comuns. Os inimigos novos usam ilustrações com animação por código e as famílias culinárias existentes. A trilha e os minigames aproveitam a edição anterior. A calibração em controle físico e partidas completas ainda está pendente.

Licenças de Three.js e Alegreya em LICENSE-three e LICENSE-font.
