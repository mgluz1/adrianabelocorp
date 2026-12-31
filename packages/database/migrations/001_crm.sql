-- CRM da Adriana Belocorp. Valores em centavos (integer); taxas em pontos-base (500 = 5%).

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Só o hash do token fica no banco: quem ler a tabela não consegue entrar.
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

-- Em funções serverless a memória não persiste, então o limite de tentativas fica aqui.
CREATE TABLE rate_limits (
  key text PRIMARY KEY,
  hits integer NOT NULL,
  resets_at timestamptz NOT NULL
);

CREATE TABLE settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL UNIQUE,
  email text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  procedure_interest text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'outro',
  utm jsonb NOT NULL DEFAULT '{}',
  stage text NOT NULL DEFAULT 'novo'
    CHECK (stage IN ('novo', 'conversa', 'proposta', 'negociacao', 'fechado', 'perdido')),
  position double precision NOT NULL DEFAULT 0,
  stage_since timestamptz NOT NULL DEFAULT now(),
  lost_reason text NOT NULL DEFAULT '',
  plan_value_cents integer CHECK (plan_value_cents > 0),
  plan_term integer,
  notes text NOT NULL DEFAULT '',
  consent_at timestamptz,
  last_contact_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contacts_stage_idx ON contacts (stage, position);
CREATE INDEX contacts_created_idx ON contacts (created_at);

CREATE TABLE stage_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  from_stage text,
  to_stage text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stage_history_contact_idx ON stage_history (contact_id, created_at DESC);

CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('nota', 'ligacao', 'reuniao', 'whatsapp_enviado', 'whatsapp_recebido', 'sistema')),
  body text NOT NULL,
  -- aberto: a conversa foi aberta no WhatsApp, sem confirmação de envio.
  status text NOT NULL DEFAULT '' CHECK (status IN ('', 'aberto', 'enviado', 'entregue', 'lido', 'falhou')),
  wa_id text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activities_contact_idx ON activities (contact_id, created_at DESC);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_at timestamptz NOT NULL,
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tasks_open_idx ON tasks (due_at) WHERE done_at IS NULL;
CREATE INDEX tasks_contact_idx ON tasks (contact_id);

CREATE TABLE proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number integer GENERATED ALWAYS AS IDENTITY UNIQUE,
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  value_cents integer NOT NULL CHECK (value_cents > 0),
  term integer NOT NULL,
  installment_cents integer NOT NULL CHECK (installment_cents > 0),
  -- Vazio = "a confirmar". A entrada nunca é calculada, só informada.
  down_payment_cents integer CHECK (down_payment_cents >= 0),
  -- Fotografia das parcelas do dia: mudar a tabela depois não altera proposta enviada.
  options jsonb NOT NULL,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho', 'enviada', 'aceita', 'recusada')),
  valid_until date NOT NULL,
  token text NOT NULL UNIQUE,
  sent_at timestamptz,
  viewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX proposals_contact_idx ON proposals (contact_id);

CREATE TABLE contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE RESTRICT,
  proposal_id uuid UNIQUE REFERENCES proposals(id) ON DELETE SET NULL,
  number text NOT NULL DEFAULT '',
  value_cents integer NOT NULL CHECK (value_cents > 0),
  term integer NOT NULL,
  installment_cents integer NOT NULL CHECK (installment_cents > 0),
  down_payment_cents integer CHECK (down_payment_cents >= 0),
  signed_on date NOT NULL,
  status text NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'concluido', 'cancelado')),
  commission_bp integer NOT NULL DEFAULT 0 CHECK (commission_bp BETWEEN 0 AND 10000),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contracts_contact_idx ON contracts (contact_id);
CREATE INDEX contracts_signed_idx ON contracts (signed_on);

CREATE TABLE commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  installment integer NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  due_on date NOT NULL,
  paid_on date,
  canceled_at timestamptz,
  UNIQUE (contract_id, installment)
);
CREATE INDEX commissions_due_idx ON commissions (due_on) WHERE paid_on IS NULL AND canceled_at IS NULL;
