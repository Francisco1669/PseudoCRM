export const STAGES = ["Prospecção", "Contato Iniciado", "Cotação", "Fechamento"];

export const sellerTarget = {
  nome: "João Martins",
  metaMensal: 50000,
  metaCargas: 16
};

export const seedSellerPerformance = {
  "2026-03": [
    { vendedor: "João Martins", cargas: 9, receita: 41200, oportunidades: 24 },
    { vendedor: "Maria Costa", cargas: 12, receita: 53800, oportunidades: 27 },
    { vendedor: "Renato Alves", cargas: 11, receita: 46700, oportunidades: 25 },
    { vendedor: "Carla Gomes", cargas: 8, receita: 37200, oportunidades: 21 },
    { vendedor: "Diego Nunes", cargas: 7, receita: 32100, oportunidades: 20 },
    { vendedor: "Paula Reis", cargas: 10, receita: 45100, oportunidades: 23 },
    { vendedor: "André Silva", cargas: 6, receita: 28900, oportunidades: 19 },
    { vendedor: "Bianca Melo", cargas: 8, receita: 34400, oportunidades: 22 },
    { vendedor: "Felipe Rocha", cargas: 5, receita: 24100, oportunidades: 17 },
    { vendedor: "Aline Santos", cargas: 7, receita: 30800, oportunidades: 18 }
  ],
  "2026-04": [
    { vendedor: "João Martins", cargas: 10, receita: 43600, oportunidades: 26 },
    { vendedor: "Maria Costa", cargas: 13, receita: 56200, oportunidades: 28 },
    { vendedor: "Renato Alves", cargas: 12, receita: 50100, oportunidades: 26 },
    { vendedor: "Carla Gomes", cargas: 9, receita: 39500, oportunidades: 22 },
    { vendedor: "Diego Nunes", cargas: 8, receita: 33700, oportunidades: 20 },
    { vendedor: "Paula Reis", cargas: 11, receita: 48800, oportunidades: 24 },
    { vendedor: "André Silva", cargas: 7, receita: 30100, oportunidades: 19 },
    { vendedor: "Bianca Melo", cargas: 9, receita: 37100, oportunidades: 22 },
    { vendedor: "Felipe Rocha", cargas: 6, receita: 25600, oportunidades: 18 },
    { vendedor: "Aline Santos", cargas: 8, receita: 32900, oportunidades: 19 }
  ],
  "2026-05": [
    { vendedor: "João Martins", cargas: 8, receita: 38900, oportunidades: 22 },
    { vendedor: "Maria Costa", cargas: 11, receita: 52100, oportunidades: 25 },
    { vendedor: "Renato Alves", cargas: 10, receita: 46200, oportunidades: 24 },
    { vendedor: "Carla Gomes", cargas: 8, receita: 35400, oportunidades: 20 },
    { vendedor: "Diego Nunes", cargas: 6, receita: 29700, oportunidades: 17 },
    { vendedor: "Paula Reis", cargas: 10, receita: 47900, oportunidades: 23 },
    { vendedor: "André Silva", cargas: 6, receita: 28800, oportunidades: 18 },
    { vendedor: "Bianca Melo", cargas: 7, receita: 33100, oportunidades: 21 },
    { vendedor: "Felipe Rocha", cargas: 5, receita: 24400, oportunidades: 16 },
    { vendedor: "Aline Santos", cargas: 6, receita: 30100, oportunidades: 17 }
  ]
};

export const initialLeads = [
  { id: "L001", nome: "MetalSul", telefone: "(11) 98811-2300", email: "compras@metalsul.com", origem: "São Paulo", destino: "Uruguaiana", etapa: "Prospecção", vendedor: "João Martins", updatedAt: "2026-04-10", mesRef: "2026-04" },
  { id: "L002", nome: "NorteFoods", telefone: "(19) 99231-1110", email: "frota@nortefoods.com", origem: "Campinas", destino: "Curitiba", etapa: "Prospecção", vendedor: "Maria Costa", updatedAt: "2026-04-12", mesRef: "2026-04" },
  { id: "L003", nome: "BioFarma", telefone: "(11) 98110-4408", email: "logistica@biofarma.com", origem: "Jundiaí", destino: "Joinville", etapa: "Prospecção", vendedor: "Renato Alves", updatedAt: "2026-04-14", mesRef: "2026-04" },
  { id: "L004", nome: "AgroVale", telefone: "(16) 99920-3322", email: "suprimentos@agrovale.com", origem: "Ribeirão Preto", destino: "Porto Alegre", etapa: "Contato Iniciado", vendedor: "João Martins", updatedAt: "2026-04-16", mesRef: "2026-04" },
  { id: "L005", nome: "TecParts", telefone: "(15) 99109-8801", email: "compras@tecparts.com", origem: "Sorocaba", destino: "Itajaí", etapa: "Contato Iniciado", vendedor: "Carla Gomes", updatedAt: "2026-04-17", mesRef: "2026-04" },
  { id: "L006", nome: "FlexLog", telefone: "(11) 98977-1020", email: "operacao@flexlog.com", origem: "Guarulhos", destino: "Caxias do Sul", etapa: "Contato Iniciado", vendedor: "Paula Reis", updatedAt: "2026-04-18", mesRef: "2026-04" },
  { id: "L007", nome: "VivaPlast", telefone: "(41) 98710-3303", email: "cotacao@vivaplast.com", origem: "Curitiba", destino: "São José dos Campos", etapa: "Cotação", vendedor: "Diego Nunes", updatedAt: "2026-04-19", mesRef: "2026-04" },
  { id: "L008", nome: "FerroLeste", telefone: "(31) 99872-1119", email: "compras@ferroleste.com", origem: "Belo Horizonte", destino: "Campinas", etapa: "Cotação", vendedor: "Bianca Melo", updatedAt: "2026-04-20", mesRef: "2026-04" },
  { id: "L009", nome: "SulCabos", telefone: "(51) 99211-7712", email: "log@sulcabos.com", origem: "Porto Alegre", destino: "Joinville", etapa: "Cotação", vendedor: "André Silva", updatedAt: "2026-04-20", mesRef: "2026-04" },
  { id: "L010", nome: "Aster Química", telefone: "(11) 97710-6611", email: "suprimentos@asterq.com", origem: "Santos", destino: "Londrina", etapa: "Prospecção", vendedor: "Aline Santos", updatedAt: "2026-04-21", mesRef: "2026-04" },
  { id: "L011", nome: "MotoVias", telefone: "(47) 99110-2210", email: "frota@motovias.com", origem: "Blumenau", destino: "São Paulo", etapa: "Contato Iniciado", vendedor: "Felipe Rocha", updatedAt: "2026-04-21", mesRef: "2026-04" },
  { id: "L012", nome: "FrioMax", telefone: "(21) 99661-8800", email: "operacao@friomax.com", origem: "Duque de Caxias", destino: "Campinas", etapa: "Cotação", vendedor: "Maria Costa", updatedAt: "2026-04-21", mesRef: "2026-04" },
  { id: "L013", nome: "LumiSteel", telefone: "(11) 98888-7711", email: "compras@lumisteel.com", origem: "São Bernardo", destino: "Canoas", etapa: "Fechamento", vendedor: "João Martins", valorFechado: 7200, updatedAt: "2026-04-11", mesRef: "2026-04" },
  { id: "L014", nome: "Nexa Agro", telefone: "(43) 99811-3000", email: "cotacao@nexaagro.com", origem: "Londrina", destino: "Santos", etapa: "Fechamento", vendedor: "Renato Alves", valorFechado: 9800, updatedAt: "2026-04-09", mesRef: "2026-04" },
  { id: "L015", nome: "PoliCore", telefone: "(54) 99771-2010", email: "logistica@policore.com", origem: "Caxias do Sul", destino: "Piracicaba", etapa: "Fechamento", vendedor: "Paula Reis", valorFechado: 11300, updatedAt: "2026-04-08", mesRef: "2026-04" },
  { id: "L016", nome: "GrãoForte", telefone: "(67) 99662-1150", email: "comercial@graoforte.com", origem: "Campo Grande", destino: "Maringá", etapa: "Contato Iniciado", vendedor: "Carla Gomes", updatedAt: "2026-04-22", mesRef: "2026-04" }
];

export const rotasBase = [
  { id: "R001", origem: "São Paulo", destino: "Uruguaiana", parceiro: "TransSul", custoBase: 8200, data: "2026-04-09" },
  { id: "R002", origem: "Campinas", destino: "Curitiba", parceiro: "RodoPrime", custoBase: 6900, data: "2026-04-12" },
  { id: "R003", origem: "Jundiaí", destino: "Joinville", parceiro: "MercoLog", custoBase: 11400, data: "2026-04-15" },
  { id: "R004", origem: "Sorocaba", destino: "Itajaí", parceiro: "Atlas Cargo", custoBase: 9350, data: "2026-04-21" },
  { id: "R005", origem: "Guarulhos", destino: "Caxias do Sul", parceiro: "Via Norte", custoBase: 16000, data: "2026-04-25" },
  { id: "R006", origem: "Santos", destino: "Londrina", parceiro: "Delta Flex", custoBase: 7800, data: "2026-03-13" },
  { id: "R007", origem: "Belo Horizonte", destino: "Campinas", parceiro: "Minas Cargo", custoBase: 7150, data: "2026-03-19" },
  { id: "R008", origem: "Porto Alegre", destino: "Joinville", parceiro: "Sul Link", custoBase: 8300, data: "2026-03-24" },
  { id: "R009", origem: "Blumenau", destino: "São Paulo", parceiro: "Rota 5", custoBase: 7550, data: "2026-04-06" },
  { id: "R010", origem: "Londrina", destino: "Santos", parceiro: "Paraná Sul", custoBase: 9020, data: "2026-04-07" },
  { id: "R011", origem: "Caxias do Sul", destino: "Piracicaba", parceiro: "Serra Brasil", custoBase: 10900, data: "2026-04-08" },
  { id: "R012", origem: "Campo Grande", destino: "Maringá", parceiro: "Centro Cargo", custoBase: 6420, data: "2026-04-08" },
  { id: "R013", origem: "Duque de Caxias", destino: "Campinas", parceiro: "Rio Track", custoBase: 12100, data: "2026-04-11" },
  { id: "R014", origem: "Goiânia", destino: "Vitória", parceiro: "BR Leste", custoBase: 9700, data: "2026-03-22" },
  { id: "R015", origem: "Maringá", destino: "Joinville", parceiro: "Norte Sul", custoBase: 6880, data: "2026-03-25" },
  { id: "R016", origem: "Piracicaba", destino: "Canoas", parceiro: "MetaFrete", custoBase: 10400, data: "2026-04-05" },
  { id: "R017", origem: "Uberlândia", destino: "Santos", parceiro: "Agiliza", custoBase: 7990, data: "2026-04-04" },
  { id: "R018", origem: "Jacareí", destino: "Itajaí", parceiro: "Costa Express", custoBase: 7210, data: "2026-04-03" }
];

export const cotacoesHistorico = [
  { id: "C001", cliente: "MetalSul", origem: "São Paulo", destino: "Uruguaiana", parceiro: "TransSul", custoBase: 8200, data: "2026-03-02", status: "Aprovada", mesRef: "2026-03" },
  { id: "C002", cliente: "NorteFoods", origem: "Campinas", destino: "Curitiba", parceiro: "RodoPrime", custoBase: 6900, data: "2026-03-04", status: "Aprovada", mesRef: "2026-03" },
  { id: "C003", cliente: "BioFarma", origem: "Jundiaí", destino: "Joinville", parceiro: "MercoLog", custoBase: 11400, data: "2026-03-06", status: "Revisão", mesRef: "2026-03" },
  { id: "C004", cliente: "AgroVale", origem: "Ribeirão Preto", destino: "Porto Alegre", parceiro: "Via Norte", custoBase: 14700, data: "2026-03-08", status: "Aprovada", mesRef: "2026-03" },
  { id: "C005", cliente: "TecParts", origem: "Sorocaba", destino: "Itajaí", parceiro: "Atlas Cargo", custoBase: 9350, data: "2026-03-09", status: "Negociando", mesRef: "2026-03" },
  { id: "C006", cliente: "FlexLog", origem: "Guarulhos", destino: "Caxias do Sul", parceiro: "Via Norte", custoBase: 16000, data: "2026-03-10", status: "Aprovada", mesRef: "2026-03" },
  { id: "C007", cliente: "VivaPlast", origem: "Curitiba", destino: "São José dos Campos", parceiro: "Rota 5", custoBase: 7050, data: "2026-03-11", status: "Revisão", mesRef: "2026-03" },
  { id: "C008", cliente: "FerroLeste", origem: "Belo Horizonte", destino: "Campinas", parceiro: "Minas Cargo", custoBase: 7150, data: "2026-03-13", status: "Aprovada", mesRef: "2026-03" },
  { id: "C009", cliente: "SulCabos", origem: "Porto Alegre", destino: "Joinville", parceiro: "Sul Link", custoBase: 8300, data: "2026-03-15", status: "Negociando", mesRef: "2026-03" },
  { id: "C010", cliente: "Aster Química", origem: "Santos", destino: "Londrina", parceiro: "Delta Flex", custoBase: 7800, data: "2026-03-17", status: "Aprovada", mesRef: "2026-03" },
  { id: "C011", cliente: "MotoVias", origem: "Blumenau", destino: "São Paulo", parceiro: "Rota 5", custoBase: 7550, data: "2026-03-18", status: "Aprovada", mesRef: "2026-03" },
  { id: "C012", cliente: "FrioMax", origem: "Duque de Caxias", destino: "Campinas", parceiro: "Rio Track", custoBase: 12100, data: "2026-03-21", status: "Revisão", mesRef: "2026-03" },
  { id: "C013", cliente: "LumiSteel", origem: "São Bernardo", destino: "Canoas", parceiro: "MetaFrete", custoBase: 10400, data: "2026-04-01", status: "Aprovada", mesRef: "2026-04" },
  { id: "C014", cliente: "Nexa Agro", origem: "Londrina", destino: "Santos", parceiro: "Paraná Sul", custoBase: 9020, data: "2026-04-02", status: "Aprovada", mesRef: "2026-04" },
  { id: "C015", cliente: "PoliCore", origem: "Caxias do Sul", destino: "Piracicaba", parceiro: "Serra Brasil", custoBase: 10900, data: "2026-04-03", status: "Negociando", mesRef: "2026-04" },
  { id: "C016", cliente: "GrãoForte", origem: "Campo Grande", destino: "Maringá", parceiro: "Centro Cargo", custoBase: 6420, data: "2026-04-04", status: "Aprovada", mesRef: "2026-04" },
  { id: "C017", cliente: "CromoParts", origem: "São Paulo", destino: "Criciúma", parceiro: "Catarina Sul", custoBase: 11900, data: "2026-04-05", status: "Revisão", mesRef: "2026-04" },
  { id: "C018", cliente: "BlueFoods", origem: "Campinas", destino: "Florianópolis", parceiro: "Litoral Cargo", custoBase: 8750, data: "2026-04-06", status: "Aprovada", mesRef: "2026-04" },
  { id: "C019", cliente: "AgriMax", origem: "Goiânia", destino: "Vitória", parceiro: "BR Leste", custoBase: 9700, data: "2026-04-07", status: "Negociando", mesRef: "2026-04" },
  { id: "C020", cliente: "NeoSteel", origem: "Uberlândia", destino: "Santos", parceiro: "Agiliza", custoBase: 7990, data: "2026-04-08", status: "Aprovada", mesRef: "2026-04" },
  { id: "C021", cliente: "Solar Grid", origem: "Jacareí", destino: "Itajaí", parceiro: "Costa Express", custoBase: 7210, data: "2026-04-09", status: "Aprovada", mesRef: "2026-04" },
  { id: "C022", cliente: "NorteQuim", origem: "Jundiaí", destino: "Araucária", parceiro: "RodoPrime", custoBase: 6800, data: "2026-04-10", status: "Revisão", mesRef: "2026-04" },
  { id: "C023", cliente: "MacroFerro", origem: "Betim", destino: "Sorocaba", parceiro: "Minas Cargo", custoBase: 7740, data: "2026-04-11", status: "Aprovada", mesRef: "2026-04" },
  { id: "C024", cliente: "Polo Agro", origem: "Maringá", destino: "Joinville", parceiro: "Norte Sul", custoBase: 6880, data: "2026-04-12", status: "Negociando", mesRef: "2026-04" },
  { id: "C025", cliente: "Linhas BR", origem: "Osasco", destino: "Caxias do Sul", parceiro: "Via Norte", custoBase: 11800, data: "2026-04-13", status: "Aprovada", mesRef: "2026-04" },
  { id: "C026", cliente: "Prime Cold", origem: "Duque de Caxias", destino: "Curitiba", parceiro: "Rio Track", custoBase: 11500, data: "2026-04-14", status: "Revisão", mesRef: "2026-04" },
  { id: "C027", cliente: "Farma Plus", origem: "São Paulo", destino: "Lages", parceiro: "Catarina Sul", custoBase: 10200, data: "2026-04-15", status: "Aprovada", mesRef: "2026-04" },
  { id: "C028", cliente: "Auto Giro", origem: "Sorocaba", destino: "Porto Alegre", parceiro: "Serra Brasil", custoBase: 13300, data: "2026-04-16", status: "Negociando", mesRef: "2026-04" },
  { id: "C029", cliente: "Vita Grain", origem: "Rondonópolis", destino: "Paranaguá", parceiro: "Centro Cargo", custoBase: 12600, data: "2026-05-02", status: "Aprovada", mesRef: "2026-05" },
  { id: "C030", cliente: "Alta Embalagens", origem: "Campinas", destino: "Joinville", parceiro: "MercoLog", custoBase: 8500, data: "2026-05-03", status: "Revisão", mesRef: "2026-05" },
  { id: "C031", cliente: "Gran Petro", origem: "Macaé", destino: "Betim", parceiro: "Eixo Brasil", custoBase: 14100, data: "2026-05-04", status: "Aprovada", mesRef: "2026-05" },
  { id: "C032", cliente: "Nova Liga", origem: "Taubaté", destino: "Criciúma", parceiro: "Costa Express", custoBase: 9800, data: "2026-05-05", status: "Negociando", mesRef: "2026-05" },
  { id: "C033", cliente: "Agro Delta", origem: "Goiânia", destino: "Londrina", parceiro: "Paraná Sul", custoBase: 9100, data: "2026-05-06", status: "Aprovada", mesRef: "2026-05" },
  { id: "C034", cliente: "SteelOne", origem: "Santo André", destino: "Canoas", parceiro: "MetaFrete", custoBase: 10700, data: "2026-05-07", status: "Revisão", mesRef: "2026-05" },
  { id: "C035", cliente: "Orion Food", origem: "Limeira", destino: "Curitiba", parceiro: "RodoPrime", custoBase: 7400, data: "2026-05-08", status: "Aprovada", mesRef: "2026-05" }
];
