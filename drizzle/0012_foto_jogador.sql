CREATE TABLE "jogador_foto" (
	"jogador_id" text PRIMARY KEY NOT NULL,
	"dados" text NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
