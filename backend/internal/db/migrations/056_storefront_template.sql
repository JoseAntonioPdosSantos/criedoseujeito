-- Os modelos da vitrine (decisão 0056). A escolha da loja fica na configuração de marca versionada; aqui fica
-- só o modelo de quem nunca escolheu: quem já existia continua como era (classic), loja nova nasce em atelier.
ALTER TABLE tenant ADD COLUMN storefront_default text NOT NULL DEFAULT 'classic'
  CHECK (storefront_default IN ('classic', 'atelier', 'gallery', 'essential', 'studio'));
ALTER TABLE tenant ALTER COLUMN storefront_default SET DEFAULT 'atelier';
