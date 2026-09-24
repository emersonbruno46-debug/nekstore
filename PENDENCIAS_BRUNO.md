# Pendências Comerciais & Decisões Externas — Bruno (N & K Store)

Este documento registra todas as decisões comerciais, credenciais e validações pendentes que dependem do cliente (Bruno) para operação final em produção, conforme os limites de autonomia definidos.

---

## 📋 Lista de Pendências Comerciais

### 1. Número Oficial de WhatsApp
* **Estado Atual:** Utilizando o número provisório configurável `5538900000000` em `storeService` / `AdminSettings`.
* **Ação Necessária:** Cadastrar o número oficial de atendimento com DDD e DDI no painel em `/admin/configuracoes`.

### 2. Tabela Comercial de Frete & Entregas
* **Estado Atual:** O sistema diferencia **Retirada na Loja** (grátis no balcão) de **Entrega em Domicílio** (exibe custo "A combinar no WhatsApp").
* **Ação Necessária:** Definir se haverá integração com tabela dos Correios / transportadora local ou se o frete continuará sendo orçado manualmente no atendimento.

### 3. Validação das Regras de Desconto Pix por Cidade
* **Estado Atual:** Regra provisória ativa com **10% OFF para Rio Pardo de Minas — MG** e **5% OFF para demais cidades**.
* **Ação Necessária:** Confirmar ou alterar os percentuais de desconto Pix no painel administrativo.

### 4. Chave Pix & Dados Bancários Oficiais
* **Estado Atual:** O modo WhatsApp instrui o cliente a receber a Chave Pix no atendimento.
* **Ação Necessária:** Cadastrar a Chave Pix oficial da loja (CPF, CNPJ, E-mail ou Aleatória) no modelo de mensagem ou nas configurações comerciais.

### 5. Pré-renderização para Links de Redes Sociais (Open Graph)
* **Estado Atual:** As metatags Open Graph foram configuradas em `index.html`. Em aplicações Single Page Application (SPA), robôs de redes sociais que não executam JavaScript podem ver a imagem/título padrão da loja.
* **Ação Necessária:** Caso seja fundamental que cada link de produto individual exiba foto e título dinâmico no preview do WhatsApp/Facebook sem abrir o site, contratar serviço de pré-renderização (ex: Prerender.io, Vercel OG Engine) ou migrar para renderização no servidor (SSR).

### 6. Política de Trocas e Horário de Funcionamento
* **Estado Atual:** A página `/loja` indica horário de funcionamento padrão (Seg-Sex 08:30 às 18:00, Sáb 08:30 às 12:30) com aviso honesto de dados pendentes para datas comemorativas.
* **Ação Necessária:** Confirmar horários de atendimento e incluir os termos formais de troca/devolução.
