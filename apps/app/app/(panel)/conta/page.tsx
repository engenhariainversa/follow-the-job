import type { Metadata } from "next";
import { authedGql } from "@/lib/session";
import { Q_ACCOUNT, type SessionInfo } from "@/lib/queries";
import { describeAgent, fmtDateTime } from "@/lib/format";
import { ConfirmButton } from "@/components/ConfirmButton";
import { EmailChangeForm } from "./EmailChangeForm";
import { revokeOtherSessions, revokeSession } from "./actions";

export const metadata: Metadata = { title: "Conta" };

const METHOD_LABELS: Record<string, string> = {
  email_code: "código por e-mail",
  password: "senha",
};

export default async function AccountPage() {
  const data = await authedGql<{
    me: { id: string; email: string; name: string | null };
    sessions: SessionInfo[];
  }>(Q_ACCOUNT);
  const others = data.sessions.filter((s) => !s.current).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Conta</h1>

      <section className="card space-y-4">
        <div>
          <h2 className="text-lg font-semibold">E-mail de acesso</h2>
          <p className="text-sm text-slate-600">
            Atual: <strong>{data.me.email}</strong>. O código de login chega
            neste endereço.
          </p>
        </div>
        <EmailChangeForm />
      </section>

      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Sessões ativas</h2>
            <p className="text-sm text-slate-600">
              Onde sua conta está conectada (app e CMS).
            </p>
          </div>
          {others > 0 && (
            <form action={revokeOtherSessions}>
              <ConfirmButton
                className="btn-danger"
                message="Encerrar todas as outras sessões? Quem estiver nelas terá que entrar de novo."
              >
                Encerrar as outras sessões
              </ConfirmButton>
            </form>
          )}
        </div>
        <ul className="divide-y divide-slate-200">
          {data.sessions.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <div className="text-sm">
                <p className="font-medium">
                  {describeAgent(s.userAgent)}
                  {s.client ? ` · ${s.client === "cms" ? "CMS" : "app"}` : ""}
                  {s.current && (
                    <span className="ml-2 rounded bg-green-50 px-2 py-0.5 text-xs text-green-800">
                      esta sessão
                    </span>
                  )}
                </p>
                <p className="text-slate-500">
                  Entrou em {fmtDateTime(s.createdAt)} por{" "}
                  {METHOD_LABELS[s.method] ?? s.method}
                  {s.ip ? ` · IP ${s.ip}` : ""} · visto em{" "}
                  {fmtDateTime(s.lastSeenAt)}
                </p>
              </div>
              {!s.current && (
                <form action={revokeSession}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-sm text-red-700 hover:underline">
                    Encerrar
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
        {data.sessions.length === 0 && (
          <p className="text-sm text-slate-500">
            Esta sessão foi aberta antes do controle de sessões. Use
            &quot;Sair&quot; e entre de novo para ela aparecer aqui.
          </p>
        )}
      </section>
    </div>
  );
}
