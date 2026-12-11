"use client";

import { type FormEvent, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import styles from "./CustomDomains.module.css";

type Domain = {
  id: string;
  domain: string;
  verificationStatus: "PENDING" | "VERIFIED" | "FAILED";
};
type Phase = "OWNERSHIP" | "DNS" | "HTTPS" | "CONNECTED";
type DnsRecord = { type: string; name: string; host: string; value: string };
type Setup = {
  domain: Domain;
  phase: Phase;
  zone: string;
  records: DnsRecord[];
  message: string;
};
type SetupRequest = { id: string; data: Setup } | { id: string; error: string };

const providers = {
  other: {
    label: "Outro provedor",
    instructions:
      "Abra a zona do domínio no serviço que gerencia o DNS e adicione os registros da tabela.",
  },
  godaddy: {
    label: "GoDaddy",
    instructions:
      "Abra Portfólio de domínios → seu domínio → DNS → Adicionar novo registro.",
    guide: "https://www.godaddy.com/pt-br/help/gerenciar-os-registros-dns-680",
  },
  registro: {
    label: "Registro.br",
    instructions:
      "Abra o domínio → DNS → Configurar zona DNS → Modo avançado → Nova entrada.",
    guide: "https://registro.br/tecnologia/caracteristicas-tecnicas/",
  },
} as const;
type Provider = keyof typeof providers;

const steps = ["Propriedade", "Apontamento", "HTTPS"];
const phaseStep: Record<Phase, number> = {
  OWNERSHIP: 0,
  DNS: 1,
  HTTPS: 2,
  CONNECTED: 3,
};
const checkLabel: Record<Phase, string> = {
  OWNERSHIP: "Verificar propriedade",
  DNS: "Verificar apontamento",
  HTTPS: "Verificar HTTPS",
  CONNECTED: "Verificar novamente",
};

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Não foi possível conectar o domínio.";
}

function domainFromInput(input: string) {
  const value = input.trim();
  const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  if (url.username || url.password || url.port || !url.hostname.includes(".")) {
    throw new Error("Informe um domínio válido, como minhaloja.com.br.");
  }
  return url.hostname;
}

function DnsInstructions({ setup }: { setup: Setup }) {
  const [provider, setProvider] = useState<Provider>("other");
  const [feedback, setFeedback] = useState("");
  const guide = providers[provider];

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(`${label} copiado.`);
    } catch {
      setFeedback("Selecione o texto do registro para copiar manualmente.");
    }
  }

  return (
    <div className={styles.instructions}>
      <label className="panel-field">
        <span>Quem gerencia o DNS do seu domínio?</span>
        <select
          className="field-input"
          value={provider}
          onChange={(event) => setProvider(event.target.value as Provider)}
        >
          {Object.entries(providers).map(([key, item]) => (
            <option key={key} value={key}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <p>
        {guide.instructions}{" "}
        {"guide" in guide && (
          <a href={guide.guide} target="_blank" rel="noreferrer">
            Ver guia
          </a>
        )}
      </p>
      <div className={styles.records}>
        <table>
          <caption>
            Registros para a zona DNS de <strong>{setup.zone}</strong>
          </caption>
          <thead>
            <tr>
              <th scope="col">Tipo</th>
              <th scope="col">Nome ou host</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {setup.records.map((record) => (
              <tr key={`${record.type}:${record.name}:${record.value}`}>
                <th scope="row">{record.type}</th>
                <td>
                  <code>{record.host}</code>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    aria-label={`Copiar nome do registro ${record.type} ${record.name}`}
                    onClick={() => void copy(record.host, "Nome")}
                  >
                    Copiar nome
                  </button>
                  <small>
                    Nome completo <code>{record.name}</code>
                  </small>
                </td>
                <td>
                  <code>{record.value}</code>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    aria-label={`Copiar valor do registro ${record.type} ${record.name}`}
                    onClick={() => void copy(record.value, "Valor")}
                  >
                    Copiar valor
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small role="status">{feedback}</small>
      <p className="panel-muted-note">
        Use o TTL padrão.{" "}
        {setup.phase === "DNS"
          ? "Se já houver um apontamento de site para o mesmo nome, ajuste esse registro. Preserve os registros de e-mail."
          : "Mantenha os demais registros. Se o TXT ainda não aparecer, aguarde a atualização do DNS e tente novamente."}
      </p>
    </div>
  );
}

export function CustomDomains({ storeId }: { storeId: string }) {
  const [domains, setDomains] = useState<Domain[] | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [hostname, setHostname] = useState("");
  const [request, setRequest] = useState<SetupRequest>();
  const [reload, setReload] = useState(0);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState<"add" | "verify" | null>(null);
  const endpoint = `/api/v1/stores/${encodeURIComponent(storeId)}/domains`;

  useEffect(() => {
    let active = true;
    apiFetch<{ domains: Domain[] }>(endpoint)
      .then(({ domains }) => {
        if (!active) return;
        setDomains(domains);
        setSelectedId(
          (current) =>
            current ||
            domains.find((row) => row.verificationStatus !== "VERIFIED")?.id ||
            domains[0]?.id ||
            "",
        );
      })
      .catch((error: unknown) => {
        if (active) setListError(errorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [endpoint, reload]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    apiFetch<Setup>(`${endpoint}/${encodeURIComponent(selectedId)}/setup`, {
      timeoutMs: 45_000,
    })
      .then((data) => {
        if (active) setRequest({ id: selectedId, data });
      })
      .catch((error: unknown) => {
        if (active) setRequest({ id: selectedId, error: errorMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [endpoint, selectedId, reload]);

  async function add(input: string) {
    setBusy("add");
    setActionError("");
    try {
      let name: string;
      try {
        name = domainFromInput(input);
      } catch {
        throw new Error("Informe um domínio válido, como minhaloja.com.br.");
      }
      const { domain } = await apiFetch<{ domain: Domain }>(endpoint, {
        method: "POST",
        json: { domain: name },
      });
      setDomains((rows) => [
        domain,
        ...(rows ?? []).filter((row) => row.id !== domain.id),
      ]);
      setSelectedId(domain.id);
      setRequest(undefined);
      setReload((count) => count + 1);
      setHostname("");
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  async function verify(id: string) {
    setBusy("verify");
    setActionError("");
    try {
      const data = await apiFetch<Setup>(
        `${endpoint}/${encodeURIComponent(id)}/verify`,
        { method: "POST", timeoutMs: 65_000 },
      );
      setRequest({ id, data });
      setDomains((rows) =>
        (rows ?? []).map((row) => (row.id === id ? data.domain : row)),
      );
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void add(hostname);
  }

  const selected = domains?.find((row) => row.id === selectedId);
  const current = request?.id === selectedId ? request : undefined;
  const setup = current && "data" in current ? current.data : undefined;
  const activeStep = setup ? phaseStep[setup.phase] : 0;
  const addWww =
    setup?.phase === "CONNECTED" &&
    setup.domain.domain === setup.zone &&
    !domains?.some((row) => row.domain === `www.${setup.zone}`);

  return (
    <div className={styles.setup}>
      <section className="panel-card-block" aria-labelledby="domain-add-title">
        <h2 id="domain-add-title">Adicionar endereço</h2>
        <form className={styles.addForm} onSubmit={submit}>
          <label className="panel-field">
            <span>Domínio da loja</span>
            <input
              className="field-input"
              required
              maxLength={512}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={hostname}
              disabled={!!busy}
              placeholder="minhaloja.com.br"
              onChange={(event) => setHostname(event.target.value)}
            />
          </label>
          <button
            className="btn btn-primary"
            disabled={!!busy || !hostname.trim()}
          >
            {busy === "add" ? "Adicionando…" : "Iniciar configuração"}
          </button>
        </form>
      </section>

      {listError && (
        <div>
          <p className="panel-alert" role="alert">
            {listError}
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setListError("");
              setReload((count) => count + 1);
            }}
          >
            Recarregar endereços
          </button>
        </div>
      )}
      {actionError && (
        <p className="panel-alert" role="alert">
          {actionError}
        </p>
      )}
      {!domains && !listError && <p role="status">Carregando endereços…</p>}

      {selected && (
        <section
          className="panel-card-block"
          aria-labelledby="domain-setup-title"
          aria-busy={!!busy || !current}
        >
          <div className={styles.header}>
            <h2 id="domain-setup-title">{selected.domain}</h2>
            {domains && domains.length > 1 && (
              <label className="panel-field">
                <span>Endereço em configuração</span>
                <select
                  className="field-input"
                  value={selectedId}
                  disabled={!!busy}
                  onChange={(event) => {
                    setSelectedId(event.target.value);
                    setActionError("");
                  }}
                >
                  {domains.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.domain} ·{" "}
                      {row.verificationStatus === "VERIFIED"
                        ? "DNS verificado"
                        : "Em configuração"}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {!current && (
            <p role="status">Consultando a configuração do domínio…</p>
          )}
          {current && "error" in current && (
            <>
              <p className="panel-alert" role="alert">
                {current.error}
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setRequest(undefined);
                  setReload((count) => count + 1);
                }}
              >
                Tentar novamente
              </button>
            </>
          )}
          {setup && (
            <>
              <ol className={styles.steps} aria-label="Etapas da conexão">
                {steps.map((label, index) => (
                  <li
                    key={label}
                    aria-current={activeStep === index ? "step" : undefined}
                    data-done={activeStep > index}
                  >
                    {label}
                    {activeStep > index && (
                      <span className={styles.srOnly}> concluído</span>
                    )}
                  </li>
                ))}
              </ol>
              <p role="status" className={styles.status}>
                {setup.message}
              </p>
              {(setup.phase === "OWNERSHIP" || setup.phase === "DNS") &&
                setup.records.length > 0 && (
                  <DnsInstructions key={setup.domain.id} setup={setup} />
                )}
              <div className={styles.actions}>
                {setup.phase === "CONNECTED" && (
                  <a
                    className="btn btn-primary"
                    href={`https://${setup.domain.domain}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir vitrine
                  </a>
                )}
                <button
                  type="button"
                  className={`btn ${setup.phase === "CONNECTED" ? "btn-secondary" : "btn-primary"}`}
                  disabled={!!busy}
                  onClick={() => void verify(setup.domain.id)}
                >
                  {busy === "verify" ? "Verificando…" : checkLabel[setup.phase]}
                </button>
                {addWww && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={!!busy}
                    onClick={() => void add(`www.${setup.zone}`)}
                  >
                    Adicionar versão com www
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
