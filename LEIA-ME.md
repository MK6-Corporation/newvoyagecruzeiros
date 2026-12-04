# LP New Voyages Cruzeiros

Abra `index.html` no navegador ou publique a pasta inteira em qualquer hospedagem estática
(Hostinger, Netlify, Vercel, Cloudflare Pages...).

## Onde mexer

| O quê | Arquivo |
|---|---|
| Ofertas (valores, datas, roteiros, inclusos) e destinos | `js/pacotes.js` |
| WhatsApp, webhook/CRM, conversão do Google Ads, Instagram | topo de `js/main.js` (`NV_CONFIG`) |
| Cores, fontes, animações | `css/style.css` |
| Vídeos | `assets/videos/` (ver `LEIA-ME.txt` lá dentro) |

## Instagram (@newvoyagescruzeiros)

O perfil, o botão "Seguir" e os destaques já apontam para o Instagram da marca.
Para o feed mostrar **os posts reais, atualizando sozinho**:

1. Crie uma conta grátis em https://behold.so e conecte o Instagram da New Voyages
   (precisa ser conta Profissional/Criador).
2. Crie um feed do tipo **JSON** e copie a URL (`https://feeds.behold.so/...`).
3. Cole em `NV_CONFIG.instagram.beholdFeedUrl` no `js/main.js`.

Alternativa sem cadastro: coloque links de posts em `NV_CONFIG.instagram.posts`.
O site usa o embed oficial do Instagram.

Enquanto nada disso estiver configurado, o feed mostra um mosaico de fotos que leva ao perfil.

## Leads na planilha (Google Sheets)

O script `automacao/planilha-leads.gs` organiza a planilha "Leads New Voyage" e grava cada lead do formulário numa linha nova, com o mais recente no topo.

Instalação (uma vez só, uns 5 minutos):

1. Abra a planilha e vá em **Extensões > Apps Script**.
2. Apague o que estiver no editor, cole todo o conteúdo de `automacao/planilha-leads.gs` e salve (ícone de disquete).
3. No seletor de funções no topo, escolha `organizarPlanilha` e clique em **Executar**. O Google vai pedir autorização: escolha sua conta, clique em "Avançado" e em "Acessar (não seguro)". Isso aparece porque o script é seu e não passou por revisão do Google.
4. Clique em **Implantar > Nova implantação**. Em "Tipo", escolha **App da Web**. Preencha:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Clique em **Implantar** e copie a URL que termina em `/exec`.
6. Cole essa URL em `webhookUrl`, no topo de `js/main.js`, e suba o site.

Para conferir, abra a URL `/exec` no navegador: deve aparecer `{"ok":true,...}`. Na planilha, recarregue a página: surge o menu **New Voyages** com "Inserir lead de teste".

O que a planilha faz:

- **Aba Leads**: cabeçalho fixo, filtros, WhatsApp clicável (abre a conversa), temperatura colorida (Quente, Morno, Frio), status do atendimento em lista suspensa (Novo, Em atendimento, Cotação enviada, Negociando, Fechado, Perdido), data de próximo contato que fica vermelha quando vence, campo de observações e as UTMs da campanha. Quando a mesma pessoa envia de novo, a observação avisa a data do envio anterior.
- **Aba Resumo**: total de leads, hoje, últimos 7 dias, mês, divisão por temperatura e por status, taxa de fechamento, leads por cruzeiro e por origem.
- **Aviso por e-mail** (opcional): preencha `emailAviso` no topo do script para receber um e-mail a cada lead Quente.

Se mudar o script depois, use **Implantar > Gerenciar implantações > editar (lápis) > Versão: Nova versão**. Assim a URL continua a mesma.

## Rastreamento

- Google Ads `AW-18560313982` e GA4 `G-HJ4N45WBNC` já estão no `<head>` (as mesmas tags do site atual).
- O envio do formulário dispara `generate_lead` (GA4), `lead_pre_qualificado` (dataLayer),
  `fbq('track','Lead')` se o Pixel existir, e a conversão do Ads se `googleAdsConversao` for preenchido.

## Fotos

Fotos de navios e destinos vêm do Wikimedia Commons, com licença Creative Commons.
Os créditos aparecem no rodapé ("Créditos das imagens") e são obrigatórios enquanto essas fotos estiverem no ar.
A foto do topo é do Unsplash. A da MSC Divina veio do site atual da New Voyages.
