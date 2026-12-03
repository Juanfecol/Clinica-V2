import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import { LiquidButton } from "./LiquidGlass";
import { getCleanEventSourceUrl, readCookie } from "../utils/attribution";
import {
  generateMetaEventId,
  trackLeadConversion,
  trackWhatsAppClick,
} from "../utils/metaGoogleTracking";

/**
 * Inbound Webhook de GoHighLevel
 * (Automatización -> Nuevo flujo -> Activador: Webhook entrante).
 */
const GHL_WEBHOOK_URL =
  "https://services.leadconnectorhq.com/hooks/gfTxFynWnzP12lVZbIc4/webhook-trigger/2b018942-88ea-4461-8422-d8a9b5d99565";
const CLINIC_WHATSAPP = "351912907024";
const PRIVACY_URL = "/politica-de-privacidade";

const TREATMENTS = [
  "1 Implante Dentário (745 €)",
  "2 a 4 Implantes (Campanha)",
  "Arcada Completa — Protocolo Fixo (4.800 €)",
  "Ortodontia / Aparelho",
  "Higiene Oral / Avaliação Geral",
  "Urgência Dentária",
];

const URGENCY_OPTIONS = ["Esta semana", "Este mês", "Só a recolher informações"];
const PERIOD_OPTIONS = ["Manhã", "Tarde", "Qualquer horário"];

interface AttributionData {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
  gclid: string;
  fbp: string;
  fbc: string;
  landing_page: string;
  event_source_url: string;
  action_source: "website";
  referrer: string;
}

function captureAttribution(): AttributionData {
  const storageKey = "csmo_attribution_v1";
  const cleanSourceUrl = getCleanEventSourceUrl();
  try {
    const params = new URLSearchParams(window.location.search);
    const savedRaw = sessionStorage.getItem(storageKey);
    const saved: Partial<AttributionData> = savedRaw ? JSON.parse(savedRaw) : {};
    const fbclid = params.get("fbclid") || saved.fbclid || "";
    const fbp = readCookie("_fbp") || saved.fbp || "";
    let fbc = readCookie("_fbc") || saved.fbc || "";
    if (!fbc && fbclid) {
      fbc = `fb.1.${Date.now()}.${fbclid}`;
    }

    const data: AttributionData = {
      utm_source: params.get("utm_source") || saved.utm_source || "",
      utm_medium: params.get("utm_medium") || saved.utm_medium || "",
      utm_campaign: params.get("utm_campaign") || saved.utm_campaign || "",
      utm_content: params.get("utm_content") || saved.utm_content || "",
      utm_term: params.get("utm_term") || saved.utm_term || "",
      fbclid,
      gclid: params.get("gclid") || saved.gclid || "",
      fbp,
      fbc,
      landing_page: saved.landing_page || cleanSourceUrl,
      event_source_url: cleanSourceUrl,
      action_source: "website",
      referrer: saved.referrer || document.referrer || "",
    };

    sessionStorage.setItem(storageKey, JSON.stringify(data));
    return data;
  } catch {
    return {
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      utm_content: "",
      utm_term: "",
      fbclid: "",
      gclid: "",
      fbp: "",
      fbc: "",
      landing_page: cleanSourceUrl,
      event_source_url: cleanSourceUrl,
      action_source: "website",
      referrer: "",
    };
  }
}

interface LeadPreQualWidgetProps {
  onOpenPrivacy?: () => void;
}

export const LeadPreQualWidget: React.FC<LeadPreQualWidgetProps> = ({
  onOpenPrivacy,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [treatment, setTreatment] = useState("");
  const [urgency, setUrgency] = useState("Esta semana");
  const [period, setPeriod] = useState("Qualquer horário");
  const [hasPanoramic, setHasPanoramic] = useState<"Sim" | "Não">("Não");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [rgpdConsent, setRgpdConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attribution, setAttribution] = useState<AttributionData | null>(null);

  useEffect(() => {
    setAttribution(captureAttribution());
  }, []);

  const buildWhatsAppUrl = () => {
    const text =
      `Olá! Pedi informações no site da Clínica Santa Maria dos Olivais.\n` +
      `• Nome: ${name}\n` +
      `• Tratamento: ${treatment}\n` +
      `• Prazo: ${urgency} (${period})\n` +
      `• Já tem panorâmica/orçamento: ${hasPanoramic}`;
    return `https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Proteção anti-spam Honeypot contra bots automatizados
    if (honeypot.trim() !== "") {
      setStep(4);
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!name.trim() || cleanPhone.length < 9) {
      setError("Por favor, indique o seu nome e um número de telemóvel válido.");
      return;
    }
    if (!rgpdConsent) {
      setError("Por favor, aceite o consentimento de contacto para avançar.");
      return;
    }

    setLoading(true);
    const currentAttribution = attribution || captureAttribution();
    const cleanSourceUrl =
      currentAttribution.event_source_url || getCleanEventSourceUrl();
    const normalizedPhone = cleanPhone.startsWith("351")
      ? `+${cleanPhone}`
      : `+351${cleanPhone}`;
    const eventId = generateMetaEventId("lead");

    // 1. Dispara evento de conversão 'Lead' no Meta Pixel (com event_source_url e eventID), Google Ads e GA4
    trackLeadConversion({
      nome: name.trim(),
      telefone: normalizedPhone,
      tratamento: treatment,
      eventId,
    });

    const payload = {
      source: "website_prequal_widget",
      name: name.trim(),
      phone: normalizedPhone,
      email: email.trim(),
      tratamento_de_interesse: treatment,
      urgencia: urgency,
      periodo_preferido: period,
      tem_panoramica_ou_orcamento: hasPanoramic,
      preferencia_contacto: "WhatsApp",
      rgpd_consent: true,
      submitted_at: new Date().toISOString(),
      ...currentAttribution,
      event_source_url: cleanSourceUrl,
      eventSourceUrl: cleanSourceUrl,
      action_source: "website",
      actionSource: "website",
      event_id: eventId,
      eventId,
      url: cleanSourceUrl,
      page_url: cleanSourceUrl,
      attributionSource: {
        url: cleanSourceUrl,
        event_source_url: cleanSourceUrl,
        utmSource: currentAttribution.utm_source || undefined,
        utmMedium: currentAttribution.utm_medium || undefined,
        utmCampaign: currentAttribution.utm_campaign || undefined,
        utmContent: currentAttribution.utm_content || undefined,
        utmTerm: currentAttribution.utm_term || undefined,
        fbclid: currentAttribution.fbclid || undefined,
        gclid: currentAttribution.gclid || undefined,
        fbp: currentAttribution.fbp || undefined,
        fbc: currentAttribution.fbc || undefined,
        referrer: currentAttribution.referrer || undefined,
      },
    };

    try {
      // 2. Envia também ao endpoint /api/ghl-lead em segundo plano (sincronização CAPI e contacto GHL com event_source_url)
      fetch("/api/ghl-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          nome: name.trim(),
          telefone: normalizedPhone,
          email: email.trim(),
          tratamento: treatment,
          dia: urgency,
          hora: period,
          event_id: eventId,
          event_source_url: cleanSourceUrl,
          attribution: {
            ...currentAttribution,
            event_source_url: cleanSourceUrl,
          },
        }),
      }).catch(() => {});

      if (GHL_WEBHOOK_URL && !GHL_WEBHOOK_URL.includes("TU_WEBHOOK_AQUI")) {
        await fetch(GHL_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      setStep(4);
    } catch {
      // Mesmo se houver falha de rede, mantém o paciente no fluxo via WhatsApp
      setStep(4);
    } finally {
      setLoading(false);
    }
  };

  const stepsMeta = [
    { num: 1, label: "Tratamento" },
    { num: 2, label: "Disponibilidade" },
    { num: 3, label: "Contacto" },
  ] as const;

  return (
    <div
      aria-label="Pedido de avaliação clínica"
      className="w-full font-sans text-ink"
    >
      {/* Barra de progresso editorial dos 3 passos */}
      {step < 4 && (
        <div className="mb-5 pb-3.5 border-b border-rule flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            {stepsMeta.map((s, idx) => {
              const isActive = step === s.num;
              const isDone = step > s.num;
              return (
                <React.Fragment key={s.num}>
                  <button
                    type="button"
                    disabled={s.num > step}
                    onClick={() => {
                      if (s.num < step) setStep(s.num);
                    }}
                    className={`inline-flex items-center gap-1.5 text-xs transition-colors ${
                      s.num < step ? "cursor-pointer" : "cursor-default"
                    } ${
                      isActive
                        ? "text-clinic-navy font-semibold"
                        : isDone
                        ? "text-ink/80 hover:text-clinic-navy font-medium"
                        : "text-muted/60 font-normal"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] tabular-nums inline-flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-clinic-navy text-white font-semibold shadow-xs"
                          : isDone
                          ? "bg-clinic-navy/15 text-clinic-navy font-semibold"
                          : "bg-stone text-muted"
                      }`}
                    >
                      {s.num}
                    </span>
                    <span>{s.label}</span>
                  </button>
                  {idx < stepsMeta.length - 1 && (
                    <span className="w-4 sm:w-6 h-px bg-rule" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <span className="rounded-full bg-clinic-navy/8 border border-clinic-navy/15 px-3 py-1 text-[11px] font-semibold text-clinic-navy tabular-nums">
            Passo {step} de 3
          </span>
        </div>
      )}

      {/* PASSO 1: Tratamento */}
      {step === 1 && (
        <div className="space-y-3.5">
          <p className="text-xs sm:text-[13px] font-medium text-ink/80">
            1. Selecione o tratamento ou serviço em que tem interesse:
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TREATMENTS.map((item, idx) => {
              const isSelected = treatment === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setTreatment(item);
                    setStep(2);
                  }}
                  className={`group relative rounded-2xl border px-4 py-3.5 text-left text-xs sm:text-[13px] font-medium transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "border-clinic-navy bg-clinic-navy text-white shadow-sm"
                      : "border-rule bg-white/75 text-ink hover:border-clinic-navy/50 hover:bg-white hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`text-[11px] tabular-nums font-semibold shrink-0 ${
                        isSelected
                          ? "text-white/80"
                          : "text-clinic-navy/60 group-hover:text-clinic-navy"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="leading-snug tabular-nums">{item}</span>
                  </div>
                  <ArrowRight
                    size={14}
                    className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                      isSelected
                        ? "text-white"
                        : "text-muted/60 group-hover:text-clinic-navy"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PASSO 2: Disponibilidade e contexto comercial */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-clinic-navy/[0.05] border border-clinic-navy/12 px-3.5 py-2 text-xs text-ink/85">
            <span className="truncate tabular-nums">
              <strong className="font-semibold text-clinic-navy">Tratamento:</strong>{" "}
              {treatment}
            </span>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-[11px] font-semibold text-clinic-navy underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Alterar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-ink/85">
                Quando gostaria de ser atendido(a)?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {URGENCY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setUrgency(opt)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      urgency === opt
                        ? "border-clinic-navy bg-clinic-navy text-white shadow-xs"
                        : "border-rule bg-white/80 text-ink/80 hover:border-clinic-navy/40 hover:bg-white"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-ink/85">
                Período preferido
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPeriod(opt)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      period === opt
                        ? "border-clinic-navy bg-clinic-navy text-white shadow-xs"
                        : "border-rule bg-white/80 text-ink/80 hover:border-clinic-navy/40 hover:bg-white"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-ink/85">
              Já tem radiografia panorâmica ou orçamento anterior?
            </label>
            <div className="flex gap-2">
              {(["Sim", "Não"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setHasPanoramic(opt)}
                  className={`rounded-xl border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                    hasPanoramic === opt
                      ? "border-clinic-navy bg-clinic-navy text-white shadow-xs"
                      : "border-rule bg-white/80 text-ink/80 hover:border-clinic-navy/40 hover:bg-white"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <LiquidButton
              type="button"
              variant="secondary"
              onClick={() => setStep(1)}
              className="!px-4 !py-2 !text-xs !font-medium text-ink cursor-pointer"
            >
              <span>← Voltar</span>
            </LiquidButton>
            <LiquidButton
              type="button"
              variant="primary"
              onClick={() => setStep(3)}
              className="!px-6 !py-2.5 !text-xs !font-semibold cursor-pointer"
            >
              <span>Continuar</span>
              <ArrowRight size={13} />
            </LiquidButton>
          </div>
        </div>
      )}

      {/* PASSO 3: Contacto + Consentimento RGPD */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-clinic-navy/[0.05] border border-clinic-navy/12 px-3.5 py-2 text-xs text-ink/85">
            <span className="truncate tabular-nums">
              <strong className="font-semibold text-clinic-navy">Resumo:</strong>{" "}
              {treatment} · {urgency} · {period}
            </span>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-[11px] font-semibold text-clinic-navy underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Editar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink/85">
                Nome completo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Maria Silva"
                className="w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-xs sm:text-sm text-ink placeholder:text-muted/50 focus:border-clinic-navy focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink/85">
                Telemóvel / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex.: 912 345 678"
                className="w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-xs sm:text-sm text-ink tabular-nums placeholder:text-muted/50 focus:border-clinic-navy focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink/85">
              E-mail (opcional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@email.pt"
              className="w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-xs sm:text-sm text-ink placeholder:text-muted/50 focus:border-clinic-navy focus:outline-none transition-colors"
            />
          </div>

          {/* Campo Honeypot invisível para proteção anti-spam */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="csmo-website-hp">Website</label>
            <input
              id="csmo-website-hp"
              type="text"
              name="website_hp"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <label className="flex items-start gap-2.5 pt-1 text-[11.5px] text-muted leading-relaxed cursor-pointer">
            <input
              type="checkbox"
              checked={rgpdConsent}
              onChange={(e) => setRgpdConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-rule accent-clinic-navy shrink-0"
            />
            <span>
              Aceito ser contactado(a) por WhatsApp ou telefone pela Clínica Santa
              Maria dos Olivais para agendamento e informações, de acordo com a{" "}
              {onOpenPrivacy ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenPrivacy();
                  }}
                  className="underline text-clinic-navy font-medium cursor-pointer"
                >
                  Política de Privacidade
                </button>
              ) : (
                <a
                  href={PRIVACY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-clinic-navy font-medium"
                >
                  Política de Privacidade
                </a>
              )}
              .
            </span>
          </label>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2 gap-3">
            <LiquidButton
              type="button"
              variant="secondary"
              onClick={() => setStep(2)}
              className="!px-4 !py-2 !text-xs !font-medium text-ink cursor-pointer"
            >
              <span>← Voltar</span>
            </LiquidButton>
            <LiquidButton
              type="submit"
              variant="lime"
              disabled={loading}
              className="!px-6 !py-3 !text-xs sm:!text-[13px] !font-semibold disabled:opacity-60 cursor-pointer"
            >
              <MessageCircle size={15} strokeWidth={2.1} />
              <span>{loading ? "A enviar..." : "Receber horários no WhatsApp"}</span>
            </LiquidButton>
          </div>
        </form>
      )}

      {/* PASSO 4: Confirmação */}
      {step === 4 && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-5 sm:p-6 space-y-3.5 text-center">
          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center shadow-sm">
            <CheckCircle2 size={20} />
          </div>
          <p className="font-serif text-xl sm:text-2xl text-ink font-normal">
            Pedido recebido com sucesso!
          </p>
          <p className="text-xs sm:text-sm text-muted max-w-md mx-auto leading-relaxed tabular-nums">
            A nossa equipa vai enviar-lhe os horários disponíveis pelo WhatsApp
            oficial (+351 912 907 024). Se preferir acelerar, pode abrir o chat agora:
          </p>
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <LiquidButton
              href={buildWhatsAppUrl()}
              onClick={() => trackWhatsAppClick(treatment)}
              target="_blank"
              rel="noopener noreferrer"
              variant="lime"
              className="!px-6 !py-3 !text-xs sm:!text-sm !font-semibold"
            >
              <MessageCircle size={16} />
              <span>Abrir WhatsApp da Clínica</span>
            </LiquidButton>
            <LiquidButton
              type="button"
              variant="secondary"
              onClick={() => setStep(1)}
              className="!px-4 !py-2.5 !text-xs !font-medium text-ink cursor-pointer"
            >
              <span>Fazer novo pedido</span>
            </LiquidButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadPreQualWidget;
