# Ofertas em destaque

Site estático para exibir ofertas de afiliado da Shopee usando um CSV como catálogo. Não coleta credenciais e não acessa nem publica anúncios dentro do marketplace.

## Atualizar ofertas

Edite `offers.csv`, mantendo o cabeçalho:

```csv
title,category,price,affiliate_url,description,image_url
```

Uma linha por oferta. `title` e `affiliate_url` são obrigatórios; os outros campos podem ficar vazios. Links precisam ser HTTPS e usar um domínio da Shopee (`shopee.com.br`, seus subdomínios ou `shope.ee`). Para valores que contenham vírgulas, coloque o campo entre aspas e escape aspas internas duplicando-as.

O preço deve ser mantido atualizado e confirmado na loja. A imagem é opcional e precisa ter URL HTTPS. Use apenas links de afiliado autorizados e imagens que você tenha permissão para publicar.

## Testar localmente

Na pasta do projeto, execute:

```sh
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Não abra o arquivo HTML diretamente: o navegador precisa servir o CSV pelo mesmo endereço.

## Publicar na Vercel

Importe a pasta do projeto em um repositório Git e conecte o repositório à Vercel como site estático, sem comando de build. Cada atualização do `offers.csv` precisa ser enviada ao repositório para gerar uma nova publicação.

## Limites atuais

Este MVP não busca produtos, atualiza preços nem publica sozinho. Sem acesso à API/feed oficial, alguém precisa atualizar o CSV e republicar o site. A automação pode ser conectada depois que houver acesso documentado e autorizado; não coloque tokens ou chaves no CSV ou no código do navegador.
