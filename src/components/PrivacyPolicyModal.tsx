import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SupportedLocale } from '../i18n/types';
import { LiquidButton } from './LiquidGlass';

export type LegalModalTab = 'privacy' | 'terms';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale?: SupportedLocale;
  initialTab?: LegalModalTab;
}

interface LegalCopy {
  eyebrow: string;
  titlePrivacy: string;
  titleTerms: string;
  tabPrivacy: string;
  tabTerms: string;
  subtitle: string;
  closeAria: string;
  closeBtn: string;
  privacySections: { heading: string; body: string }[];
  termsSections: { heading: string; body: string }[];
}

const LEGAL_COPY: Record<SupportedLocale, LegalCopy> = {
  pt: {
    eyebrow: 'CONFORMIDADE LEGAL PORTUGAL · RGPD, OMD & ERS',
    titlePrivacy: 'Política de Privacidade & Cookies',
    titleTerms: 'Termos, Condições & Regulamentação ERS/OMD',
    tabPrivacy: 'Privacidade & Cookies (RGPD)',
    tabTerms: 'Termos Legais & Saúde (Portugal)',
    subtitle:
      'Sisos & Sorrisos, Lda. (NIF 513863303) · Direção Clínica: Dra. Ana Duarte Mata (Cédula OMD n.º 7720) · Registo ERS (DL n.º 238/2015).',
    closeAria: 'Fechar informações legais',
    closeBtn: 'Compreendi',
    privacySections: [
      {
        heading: '01. Entidade Responsável pelo Tratamento',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), titular da Clínica Santa Maria dos Olivais, com instalações na Estrada de Moscavide N 32C, 1800-279 Lisboa, sob direção clínica da Dra. Ana Duarte Mata (Médica Dentista, Cédula Profissional OMD n.º 7720). Contacto direto para proteção de dados: clinicasmod@gmail.com · Tel. +351 300 601 645.',
      },
      {
        heading: '02. Política de Cookies & Consent Mode v2 (ePrivacy)',
        body: 'Este website respeita a sua privacidade por defeito: os cookies analíticos e de medição de campanhas (Google Analytics 4, Google Ads e Meta Pixel) permanecem desativados ("denied") até que dê o seu consentimento explícito no aviso de cookies. Pode aceitar apenas os cookies técnicos essenciais ou alterar a sua preferência a qualquer momento.',
      },
      {
        heading: '03. Sigilo Médico-Dentário e Processo Clínico (OMD / ERS)',
        body: 'Toda a informação clínica, radiográfica e fotográfica recolhida presencialmente na clínica destina-se exclusivamente ao diagnóstico, plano terapêutico e faturação médica, encontrando-se protegida pelo dever de sigilo profissional da Ordem dos Médicos Dentistas (OMD) e pelas normas da Entidade Reguladora da Saúde (ERS).',
      },
      {
        heading: '04. Direitos do Titular & Autoridade de Controlo (CNPD)',
        body: 'Nos termos do RGPD (UE 2016/679) e da Lei n.º 58/2019, pode solicitar a qualquer momento o acesso, retificação, portabilidade ou eliminação dos seus dados através de clinicasmod@gmail.com ou na receção. Assiste-lhe ainda o direito de apresentar reclamação junto da CNPD — Comissão Nacional de Proteção de Dados (www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Identificação Regulatória em Saúde (ERS & OMD)',
        body: 'Estabelecimento prestador de cuidados de saúde registado na Entidade Reguladora da Saúde (ERS), em cumprimento do Decreto-Lei n.º 238/2015 (Regime Jurídico das Práticas de Publicidade em Saúde) e do Regulamento ERS n.º 1058/2016. Direção Clínica assegurada pela Dra. Ana Duarte Mata, Médica Dentista inscrita na Ordem dos Médicos Dentistas com a Cédula Profissional OMD n.º 7720.',
      },
      {
        heading: '02. Natureza Informativa & Transparência Clínica',
        body: 'Os conteúdos e valores apresentados neste website têm caráter informativo e transparente, não substituindo o diagnóstico médico-dentário presencial. A Consulta de Avaliação Clínica (20€) inclui exame clínico, radiografia periapical digital e entrega de plano de tratamento e orçamento detalhado por escrito, sem compromisso.',
      },
      {
        heading: '03. Informação sobre o Custo das Chamadas (Decreto-Lei n.º 59/2021)',
        body: 'Em cumprimento do Decreto-Lei n.º 59/2021: as chamadas para os números (+351) 211 350 066 e (+351) 300 601 645 correspondem a "Chamada para a rede fixa nacional"; as chamadas para (+351) 912 907 024 e (+351) 919 861 310 correspondem a "Chamada para a rede móvel nacional", sendo tarifadas segundo o plano contratado pelo utente junto do seu operador.',
      },
      {
        heading: '04. Livro de Reclamações & Resolução Alternativa de Litígios (RAL)',
        body: 'A clínica dispõe de Livro de Reclamações físico e eletrónico (www.livroreclamacoes.pt). Nos termos da Lei n.º 144/2015, em caso de litígio de consumo, o utente pode recorrer à entidade de RAL competente: Centro de Arbitragem de Conflitos de Consumo de Lisboa (CACCL) — Rua dos Douradores, n.º 116, 2.º, 1100-207 Lisboa · www.centroarbitragemlisboa.pt.',
      },
    ],
  },
  es: {
    eyebrow: 'CUMPLIMIENTO LEGAL PORTUGAL · RGPD, OMD Y ERS',
    titlePrivacy: 'Política de Privacidad y Cookies',
    titleTerms: 'Términos, Condiciones y Normativa ERS/OMD',
    tabPrivacy: 'Privacidad y Cookies (RGPD)',
    tabTerms: 'Términos y Normativa (Portugal)',
    subtitle:
      'Sisos & Sorrisos, Lda. (NIF 513863303) · Dirección Clínica: Dra. Ana Duarte Mata (Colegiada OMD n.º 7720) · Registro ERS (DL n.º 238/2015).',
    closeAria: 'Cerrar información legal',
    closeBtn: 'Entendido',
    privacySections: [
      {
        heading: '01. Responsable del Tratamiento',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), titular de Clínica Santa Maria dos Olivais, ubicada en Estrada de Moscavide N 32C, 1800-279 Lisboa, bajo la dirección clínica de la Dra. Ana Duarte Mata (Odontóloga, Cédula OMD n.º 7720). Contacto directo: clinicasmod@gmail.com · +351 300 601 645.',
      },
      {
        heading: '02. Política de Cookies y Consent Mode v2',
        body: 'Esta web protege tu privacidad por defecto: las cookies analíticas y publicitarias (Google Analytics 4, Google Ads y Meta Pixel) permanecen desactivadas hasta que otorgas tu consentimiento en el banner de cookies. Puedes aceptar únicamente las cookies esenciales en cualquier momento.',
      },
      {
        heading: '03. Secreto Médico e Historia Clínica (OMD / ERS)',
        body: 'Los registros radiológicos, fotográficos y de salud recabados en consulta se destinan exclusivamente a tu diagnóstico odontológico, plan terapéutico y facturación médica, protegidos bajo estricto secreto profesional conforme a la Ordem dos Médicos Dentistas (OMD) y la Entidade Reguladora da Saúde (ERS).',
      },
      {
        heading: '04. Tus Derechos y Autoridad de Control (CNPD)',
        body: 'Conforme al RGPD (UE 2016/679) y la Ley portuguesa n.º 58/2019, puedes ejercer tus derechos de acceso, rectificación, portabilidad o supresión escribiendo a clinicasmod@gmail.com, así como acudir a la Comissão Nacional de Proteção de Dados (www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Registro Sanitario Oficial (ERS y OMD)',
        body: 'Centro sanitario registrado en la Entidade Reguladora da Saúde (ERS) conforme al Decreto-Ley n.º 238/2015 sobre publicidad en salud y el Reglamento ERS n.º 1058/2016. Dirección Clínica: Dra. Ana Duarte Mata, inscrita en la Ordem dos Médicos Dentistas con Cédula OMD n.º 7720.',
      },
      {
        heading: '02. Carácter Informativo y Transparencia de Precios',
        body: 'La información y tarifas publicadas son transparentes y orientativas, sin sustituir nunca el diagnóstico médico presencial. La Consulta de Valoración (20€) incluye examen clínico, radiografía periapical digital y entrega de presupuesto detallado por escrito sin compromiso.',
      },
      {
        heading: '03. Coste de las Llamadas Telefónicas (Decreto-Ley n.º 59/2021)',
        body: 'En cumplimiento del Decreto-Ley portugués n.º 59/2021: las llamadas a (+351) 211 350 066 y (+351) 300 601 645 corresponden a "Llamada a la red fija nacional portuguesa"; las llamadas a (+351) 912 907 024 y (+351) 919 861 310 corresponden a "Llamada a la red móvil nacional portuguesa".',
      },
      {
        heading: '04. Libro de Reclamaciones y Arbitraje de Consumo (RAL)',
        body: 'Disponemos de Libro de Reclamaciones Electrónico oficial (www.livroreclamacoes.pt). Conforme a la Ley n.º 144/2015 (RAL), la entidad de resolución alternativa de litigios en Lisboa es el Centro de Arbitragem de Conflitos de Consumo de Lisboa (CACCL — www.centroarbitragemlisboa.pt).',
      },
    ],
  },
  en: {
    eyebrow: 'PORTUGAL HEALTHCARE & LEGAL COMPLIANCE · GDPR, OMD & ERS',
    titlePrivacy: 'Privacy & Cookie Policy',
    titleTerms: 'Terms, Conditions & ERS/OMD Disclosures',
    tabPrivacy: 'Privacy & Cookies (GDPR)',
    tabTerms: 'Legal Terms & Healthcare (PT)',
    subtitle:
      'Sisos & Sorrisos, Lda. (VAT/NIF 513863303) · Clinical Director: Dr. Ana Duarte Mata (OMD License No. 7720) · ERS Registered (DL No. 238/2015).',
    closeAria: 'Close legal information',
    closeBtn: 'Understood',
    privacySections: [
      {
        heading: '01. Data Controller & Clinical Direction',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), operating Clínica Santa Maria dos Olivais at Estrada de Moscavide N 32C, 1800-279 Lisbon, under the clinical direction of Dr. Ana Duarte Mata (OMD License No. 7720). Direct contact: clinicasmod@gmail.com · +351 300 601 645.',
      },
      {
        heading: '02. Cookie Policy & Consent Mode v2',
        body: 'Analytics and campaign cookies (Google Analytics 4, Google Ads and Meta Pixel) are disabled by default until you provide explicit consent via our cookie banner. You may choose essential cookies only at any time.',
      },
      {
        heading: '03. Clinical Records & Medical Confidentiality',
        body: 'Diagnostic imaging and health records gathered in person are used strictly for your dental diagnosis, treatment planning and medical invoicing under the professional secrecy rules of the Portuguese Dental Association (OMD) and Health Regulatory Authority (ERS).',
      },
      {
        heading: '04. Data Subject Rights & Supervisory Authority (CNPD)',
        body: 'Under GDPR (EU 2016/679) and Portuguese Law No. 58/2019, you may request access, correction, portability or deletion of your data via clinicasmod@gmail.com, or contact the Portuguese Data Protection Authority (CNPD — www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Healthcare Regulatory Registration (ERS & OMD)',
        body: 'Healthcare facility registered with the Portuguese Health Regulatory Authority (ERS) in compliance with Decree-Law No. 238/2015 and ERS Regulation No. 1058/2016. Clinical Director: Dr. Ana Duarte Mata, registered with the Portuguese Dental Association under OMD License No. 7720.',
      },
      {
        heading: '02. Medical Disclaimer & Price Transparency',
        body: 'All website content and fee schedules are provided for transparency and informational purposes and do not replace an in-person clinical diagnosis. The Clinical Evaluation Consultation (€20) includes examination, digital periapical X-ray and a written treatment plan.',
      },
      {
        heading: '03. Telephone Call Cost Disclosure (Decree-Law No. 59/2021)',
        body: 'Pursuant to Portuguese Decree-Law No. 59/2021: calls to (+351) 211 350 066 and (+351) 300 601 645 are billed as calls to the Portuguese national fixed network; calls to (+351) 912 907 024 and (+351) 919 861 310 are billed as calls to the Portuguese national mobile network.',
      },
      {
        heading: '04. Electronic Complaints Book & Consumer Dispute Resolution (RAL)',
        body: 'Official Electronic Complaints Book available at www.livroreclamacoes.pt. Under Law No. 144/2015, the designated Alternative Dispute Resolution entity is the Lisbon Consumer Conflict Arbitration Center (CACCL — www.centroarbitragemlisboa.pt).',
      },
    ],
  },
  fr: {
    eyebrow: 'CONFORMITÉ LÉGALE PORTUGAL · RGPD, OMD & ERS',
    titlePrivacy: 'Politique de Confidentialité & Cookies',
    titleTerms: 'Conditions Générales & Réglementation ERS/OMD',
    tabPrivacy: 'Confidentialité & Cookies',
    tabTerms: 'Mentions Légales & Santé (PT)',
    subtitle:
      'Sisos & Sorrisos, Lda. (NIF 513863303) · Direction Clinique : Dre Ana Duarte Mata (OMD n° 7720) · Enregistrée auprès de l’ERS (DL n° 238/2015).',
    closeAria: 'Fermer les mentions légales',
    closeBtn: 'Compris',
    privacySections: [
      {
        heading: '01. Responsable du traitement médical',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), Clínica Santa Maria dos Olivais, Estrada de Moscavide N 32C, 1800-279 Lisbonne, sous la direction clinique de la Dre Ana Duarte Mata (OMD n° 7720 · clinicasmod@gmail.com · +351 300 601 645).',
      },
      {
        heading: '02. Politique de Cookies & Consent Mode v2',
        body: 'Les cookies analytiques (GA4, Google Ads, Meta Pixel) restent désactivés par défaut jusqu’à votre consentement explicite via la bannière de cookies.',
      },
      {
        heading: '03. Dossier clinique et secret professionnel',
        body: 'Les examens radiologiques et données médicales recueillis au cabinet sont couverts par le secret médical de l’Ordre des Médecins Dentistes (OMD) et les normes de l’ERS.',
      },
      {
        heading: '04. Vos droits RGPD & CNPD',
        body: 'Conformément au RGPD et à la Loi portugaise n° 58/2019, vous pouvez exercer vos droits d’accès, de rectification ou de suppression à clinicasmod@gmail.com ou auprès de la CNPD (www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Enregistrement Sanitaire (ERS & OMD)',
        body: 'Établissement de santé enregistré auprès de l’ERS conformément au Décret-Loi n° 238/2015. Direction Clinique : Dre Ana Duarte Mata (Cédula OMD n° 7720).',
      },
      {
        heading: '02. Information Médicale & Transparence des Tarifs',
        body: 'Les informations tarifaires sont transparentes et indicatives et ne remplacent pas un diagnostic clinique en cabinet. La consultation d’évaluation (20€) inclut examen, radiographie périapicale et devis écrit.',
      },
      {
        heading: '03. Coût des appels téléphoniques (Décret-Loi n° 59/2021)',
        body: 'Appels vers le 211 350 066 et le 300 601 645 : appel vers le réseau fixe national portugais. Appels vers le 912 907 024 : appel vers le réseau mobile national portugais.',
      },
      {
        heading: '04. Livre de Réclamations & Médiation de la Consommation (RAL)',
        body: 'Livre de Réclamations Électronique : www.livroreclamacoes.pt. Entité RAL (Loi n° 144/2015) : Centro de Arbitragem de Conflitos de Consumo de Lisboa (CACCL — www.centroarbitragemlisboa.pt).',
      },
    ],
  },
  de: {
    eyebrow: 'RECHTLICHE KONFORMITÄT PORTUGAL · DSGVO, OMD & ERS',
    titlePrivacy: 'Datenschutz & Cookie-Richtlinie',
    titleTerms: 'AGB, Impressum & ERS/OMD-Vorschriften',
    tabPrivacy: 'Datenschutz & Cookies',
    tabTerms: 'Rechtliches & Gesundheit (PT)',
    subtitle:
      'Sisos & Sorrisos, Lda. (NIF 513863303) · Ärztliche Leitung: Dr. Ana Duarte Mata (OMD Nr. 7720) · ERS-Registrierung (DL Nr. 238/2015).',
    closeAria: 'Rechtliche Hinweise schließen',
    closeBtn: 'Verstanden',
    privacySections: [
      {
        heading: '01. Verantwortliche Stelle',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), Clínica Santa Maria dos Olivais, Estrada de Moscavide N 32C, 1800-279 Lissabon, unter der ärztlichen Leitung von Dr. Ana Duarte Mata (OMD Nr. 7720 · clinicasmod@gmail.com).',
      },
      {
        heading: '02. Cookie-Richtlinie & Consent Mode v2',
        body: 'Analyse- und Marketing-Cookies (GA4, Google Ads, Meta Pixel) sind standardmäßig deaktiviert und werden erst nach Ihrer ausdrücklichen Zustimmung aktiviert.',
      },
      {
        heading: '03. Patientenakte & ärztliche Schweigepflicht',
        body: 'Alle in der Klinik erhobenen Röntgen- und Gesundheitsdaten unterliegen der ärztlichen Schweigepflicht gemäß den Richtlinien der OMD und ERS.',
      },
      {
        heading: '04. Ihre Rechte (DSGVO & CNPD)',
        body: 'Auskunft, Berichtigung oder Löschung Ihrer Daten können Sie jederzeit per E-Mail an clinicasmod@gmail.com anfordern. Aufsichtsbehörde in Portugal: CNPD (www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Gesundheitsbehördliche Registrierung (ERS & OMD)',
        body: 'Registrierte Gesundheitseinrichtung bei der ERS gemäß Gesetzesdekret Nr. 238/2015. Ärztliche Leitung: Dr. Ana Duarte Mata (OMD-Zulassung Nr. 7720).',
      },
      {
        heading: '02. Medizinischer Hinweis & Preistransparenz',
        body: 'Die veröffentlichten Preise dienen der Transparenz und ersetzen keine persönliche ärztliche Untersuchung in der Klinik.',
      },
      {
        heading: '03. Telefongebührenhinweis (Gesetzesdekret Nr. 59/2021)',
        body: 'Anrufe unter 211 350 066 und 300 601 645: Anruf ins nationale portugiesische Festnetz. Anrufe unter 912 907 024: Anruf ins nationale portugiesische Mobilfunknetz.',
      },
      {
        heading: '04. Beschwerdebuch & Verbraucherschlichtung (RAL)',
        body: 'Elektronisches Beschwerdebuch: www.livroreclamacoes.pt. Schlichtungsstelle (Gesetz Nr. 144/2015): CACCL Lissabon (www.centroarbitragemlisboa.pt).',
      },
    ],
  },
  it: {
    eyebrow: 'CONFORMITÀ LEGALE PORTOGALLO · GDPR, OMD & ERS',
    titlePrivacy: 'Informativa Privacy & Cookie',
    titleTerms: 'Termini Legali & Normativa Sanitaria ERS/OMD',
    tabPrivacy: 'Privacy & Cookie (GDPR)',
    tabTerms: 'Termini & Sanità (Portogallo)',
    subtitle:
      'Sisos & Sorrisos, Lda. (NIF 513863303) · Direzione Clinica: Dott.ssa Ana Duarte Mata (OMD n. 7720) · Registrata ERS (DL n. 238/2015).',
    closeAria: 'Chiudi informazioni legali',
    closeBtn: 'Ho capito',
    privacySections: [
      {
        heading: '01. Titolare del trattamento clinico',
        body: 'Sisos & Sorrisos, Lda. (NIF 513863303), Clínica Santa Maria dos Olivais, Estrada de Moscavide N 32C, 1800-279 Lisbona, sotto la direzione clinica della Dott.ssa Ana Duarte Mata (OMD n. 7720 · clinicasmod@gmail.com).',
      },
      {
        heading: '02. Cookie Policy & Consent Mode v2',
        body: 'I cookie analitici e pubblicitari (GA4, Google Ads, Meta Pixel) sono disattivati per impostazione predefinita fino al tuo consenso esplicito nel banner dei cookie.',
      },
      {
        heading: '03. Cartella clinica e segreto professionale',
        body: 'I dati radiografici e sanitari raccolti in clinica sono protetti dal segreto professionale medico-odontoiatrico (OMD / ERS).',
      },
      {
        heading: '04. Diritti GDPR & Autorità di Controllo (CNPD)',
        body: 'Puoi esercitare i tuoi diritti scrivendo a clinicasmod@gmail.com o rivolgendoti alla Comissão Nacional de Proteção de Dados (www.cnpd.pt).',
      },
    ],
    termsSections: [
      {
        heading: '01. Registrazione Sanitaria Ufficiale (ERS & OMD)',
        body: 'Struttura sanitaria registrata presso l’ERS ai sensi del Decreto-Legge n. 238/2015. Direzione Clinica: Dott.ssa Ana Duarte Mata (Iscrizione OMD n. 7720).',
      },
      {
        heading: '02. Natura Informativa & Trasparenza Tariffaria',
        body: 'I contenuti e i prezzi esposti hanno finalità informativa e trasparente e non sostituiscono la visita odontoiatrica in presenza.',
      },
      {
        heading: '03. Costo delle chiamate telefoniche (Decreto-Legge n. 59/2021)',
        body: 'Chiamate verso 211 350 066 e 300 601 645: chiamata verso rete fissa nazionale portoghese. Chiamate verso 912 907 024: chiamata verso rete mobile nazionale portoghese.',
      },
      {
        heading: '04. Libro dei Reclami & Risoluzione delle Controversie (RAL)',
        body: 'Libro dei Reclami Elettronico: www.livroreclamacoes.pt. Ente RAL (Legge n. 144/2015): Centro de Arbitragem de Conflitos de Consumo de Lisboa (www.centroarbitragemlisboa.pt).',
      },
    ],
  },
};

export default function PrivacyPolicyModal({
  isOpen,
  onClose,
  locale = 'pt',
  initialTab = 'privacy',
}: PrivacyPolicyModalProps) {
  const [activeTab, setActiveTab] = useState<LegalModalTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = LEGAL_COPY[locale] || LEGAL_COPY.pt;
  const sections = activeTab === 'privacy' ? copy.privacySections : copy.termsSections;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6 bg-[#14161a]/65 backdrop-blur-md animate-fade-in-up"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[88svh] flex flex-col bg-paper text-ink rounded-3xl shadow-[0_6px_14px_rgba(24,28,74,0.12),0_24px_56px_-12px_rgba(24,28,74,0.28)] border border-rule overflow-hidden">
        <div className="p-5 sm:p-7 pb-4 sm:pb-5 border-b border-rule shrink-0 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="text-left">
              <p className="eyebrow text-muted mb-1">{copy.eyebrow}</p>
              <h2
                id="privacy-modal-title"
                className="font-serif text-2xl sm:text-3xl text-ink font-normal leading-tight"
              >
                {activeTab === 'privacy' ? copy.titlePrivacy : copy.titleTerms}
              </h2>
              <p className="text-xs sm:text-[12.5px] text-muted mt-1 leading-relaxed">
                {copy.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              className="w-11 h-11 rounded-full bg-stone hover:bg-clinic-navy text-ink hover:text-white transition-colors duration-150 flex items-center justify-center shrink-0 cursor-pointer border border-rule"
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>

          {/* Seletor de separadores: Privacidade & Cookies vs. Termos & Regulamentação ERS/OMD */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                activeTab === 'privacy'
                  ? 'bg-clinic-navy text-white border-clinic-navy shadow-xs'
                  : 'bg-stone/80 text-ink/80 border-rule hover:border-clinic-navy/40'
              }`}
            >
              {copy.tabPrivacy}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                activeTab === 'terms'
                  ? 'bg-clinic-navy text-white border-clinic-navy shadow-xs'
                  : 'bg-stone/80 text-ink/80 border-rule hover:border-clinic-navy/40'
              }`}
            >
              {copy.tabTerms}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5 text-left">
          {sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h3 className="font-serif text-base sm:text-lg text-ink font-medium leading-snug">
                {sec.heading}
              </h3>
              <p className="text-[13px] sm:text-sm text-muted leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 sm:p-6 bg-stone/70 border-t border-rule flex items-center justify-end shrink-0">
          <LiquidButton
            type="button"
            variant="primary"
            onClick={onClose}
            className="!px-6 !py-2.5 !text-xs !font-semibold min-h-[44px]"
          >
            <span>{copy.closeBtn}</span>
          </LiquidButton>
        </div>
      </div>
    </div>
  );
}
