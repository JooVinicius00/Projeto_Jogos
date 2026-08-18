# GameDiary

Um "Letterboxd de jogos": busque jogos, registre o que jogou, dê notas de 0 a 5 (meia estrela) e escreva resenhas.

## Features (MVP)

- Busca de jogos — usa a API da [RAWG](https://rawg.io/apidocs) quando `RAWG_API_KEY` está definida, senão um catálogo local de exemplo
- Página do jogo com capa, sinopse, plataformas, gêneros e nota média da comunidade
- Registro no diário: nota em meia estrela, status (jogando / jogado / zerado / abandonado / quero jogar), data, curtida, rejogada
- Resenhas com marcação de spoiler (texto escondido até clicar)
- Perfil público com diário cronológico e estatísticas (registros, jogos no ano, nota média, gêneros favoritos)

Login é de demonstração: basta um nome de usuário, sem senha. Troque por um provedor de autenticação real antes de publicar.

## Rodando localmente

```bash
npm install
cp .env.example .env      # ajuste RAWG_API_KEY se tiver uma
npx prisma migrate dev
npm run seed              # opcional: catálogo + usuário de exemplo
npm run dev
```

Abra http://localhost:3000.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma · SQLite
