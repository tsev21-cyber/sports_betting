# Patinho — Standalone Design Preview

Ambiente isolado e autossuficiente para visualizar as telas redesenhadas (Dashboard + Invite) do projeto Patinho. Não depende de backend real — todas as chamadas usam dados mockados via Redux.

**Não afeta o projeto em `/home/administrator/.claude/daniel/patinho/`.**

## Como rodar

```bash
cd /home/administrator/.claude/test/standalone
npm install
npm run dev
```

Abra `http://localhost:5173`.

## Rotas disponíveis

- `/` — Dashboard redesenhada (saldo, apostas ativas, atalhos)
- `/invite/b1` — Convite redesenhado para aposta de futebol
- `/invite/b2` — Convite para aposta do BBB
- `/invite/b3` — Convite para aposta custom

## Estrutura

```
standalone/
├── package.json       # Vite + React + Redux Toolkit + Router
├── vite.config.ts     # alias @/... → src/
├── tsconfig.json
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── assets/        # logo + duck image
    ├── components/shared/  # Icons, DuckMascot, Layout
    ├── pages/         # DashboardPage, InvitePage
    ├── store/         # mocked Redux store with sample data
    ├── hooks/         # useAuth (mock)
    └── styles/        # globals.css com tokens da marca
```
