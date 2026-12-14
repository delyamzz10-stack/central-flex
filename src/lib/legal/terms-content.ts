import type { Locale } from "@/i18n/types";

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocumentBundle {
  modalTitle: string;
  updatedLabel: string;
  tabTerms: string;
  tabPrivacy: string;
  acceptButton: string;
  closeButton: string;
  terms: LegalSection[];
  privacy: LegalSection[];
}

export const LEGAL_CONTENT: Record<Locale, LegalDocumentBundle> = {
  pt: {
    modalTitle: "Termos de Uso e Política de Privacidade",
    updatedLabel: "Última atualização: dezembro de 2026",
    tabTerms: "Termos de Uso",
    tabPrivacy: "Política de Privacidade (LGPD)",
    acceptButton: "Li e concordo",
    closeButton: "Fechar",
    terms: [
      {
        heading: "1. Objeto e Uso da Conta",
        body: "Esta plataforma permite consultar ofertas disponíveis no catálogo, reservar itens temporariamente e registrar pedidos de compra. O acesso é pessoal e intransferível, sendo responsabilidade do comprador manter sua senha em sigilo.",
      },
      {
        heading: "2. Cadastro Verificado e Prevenção a Fraudes",
        body: "Para segurança de todos os usuários, o cadastro é permitido apenas via Google ou provedores de e-mail confiáveis com confirmação de endereço. Contas criadas com serviços de e-mail descartável ou uso automatizado abusivo podem ser bloqueadas.",
      },
      {
        heading: "3. Reserva, Pagamento e Confirmação",
        body: "Ao avançar para o checkout, os itens selecionados ficam reservados por tempo limitado para evitar compra duplicada. Pagamentos por cartão são processados pela Stripe com confirmação automática; pagamentos via Zelle exigem anexo de comprovante e passam por conferência do administrador.",
      },
      {
        heading: "4. Entrega e Cancelamentos",
        body: "Após a confirmação oficial do pagamento, a entrega é realizada diretamente pelo administrador utilizando o contato informado no cadastro. Reservas expiradas ou comprovantes não confirmados são cancelados e devolvidos automaticamente ao catálogo.",
      },
    ],
    privacy: [
      {
        heading: "1. Dados Coletados (Princípio da Necessidade — LGPD)",
        body: "Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), coletamos apenas os dados estritamente necessários: nome completo, e-mail, telefone/WhatsApp, histórico de pedidos e eventuais comprovantes Zelle enviados por você. Não solicitamos CPF, SSN ou endereço residencial no cadastro.",
      },
      {
        heading: "2. Finalidade do Tratamento",
        body: "Seus dados são utilizados exclusivamente para autenticar seu acesso, prevenir contas falsas, processar e acompanhar seus pedidos, validar pagamentos e permitir que o administrador conclua a entrega com segurança.",
      },
      {
        heading: "3. Segurança e Pagamentos",
        body: "Nenhum dado de cartão de crédito passa ou fica armazenado em nossos servidores — todo pagamento por cartão ocorre diretamente no ambiente criptografado da Stripe. Comprovantes Zelle ficam guardados em armazenamento privado com acesso restrito à validação do pedido.",
      },
      {
        heading: "4. Direitos do Titular (Art. 18 da LGPD)",
        body: "Você pode solicitar confirmação de tratamento, acesso, correção ou exclusão dos seus dados pessoais (respeitadas as obrigações legais de guarda de registros financeiros) entrando em contato com o administrador da plataforma.",
      },
    ],
  },
  en: {
    modalTitle: "Terms of Use & Privacy Policy",
    updatedLabel: "Last updated: December 2026",
    tabTerms: "Terms of Use",
    tabPrivacy: "Privacy Policy",
    acceptButton: "I have read and agree",
    closeButton: "Close",
    terms: [
      {
        heading: "1. Scope & Account Responsibility",
        body: "This platform enables browsing available catalog listings, temporarily reserving selected units, and submitting purchase orders. Accounts are personal and non-transferable, and buyers are responsible for keeping credentials confidential.",
      },
      {
        heading: "2. Verified Registration & Anti-Abuse",
        body: "To protect all users, registration requires Google Sign-In or a trusted email provider with address verification. Disposable email services and automated abuse are blocked.",
      },
      {
        heading: "3. Reservation, Payment & Verification",
        body: "Proceeding to checkout places a temporary hold on selected items to prevent double-selling. Card payments are processed by Stripe with automatic webhook confirmation; Zelle transfers require uploading a payment receipt for administrator review.",
      },
      {
        heading: "4. Delivery & Cancellations",
        body: "Once payment is confirmed, delivery is completed directly by the administrator through your registered contact details. Expired holds or unverified receipts are canceled and returned to the catalog.",
      },
    ],
    privacy: [
      {
        heading: "1. Data We Collect (Data Minimization)",
        body: "We collect only the minimum information needed to operate safely: full name, email address, phone number, order history, and any Zelle receipts you upload. We do not request SSN or home address during sign-up.",
      },
      {
        heading: "2. Purpose of Processing",
        body: "Your data is used exclusively for account authentication, fraud prevention, order processing, payment verification, and direct delivery coordination.",
      },
      {
        heading: "3. Payment & Storage Security",
        body: "Credit card details never touch or remain on our servers — all card payments are handled directly by Stripe. Zelle receipts are stored in private storage restricted strictly to order verification.",
      },
      {
        heading: "4. Your Privacy Rights",
        body: "You may request access, correction, or deletion of your personal data (subject to applicable legal transaction record requirements) by contacting the platform administrator.",
      },
    ],
  },
  es: {
    modalTitle: "Términos de Uso y Política de Privacidad",
    updatedLabel: "Última actualización: diciembre de 2026",
    tabTerms: "Términos de Uso",
    tabPrivacy: "Política de Privacidad",
    acceptButton: "He leído y acepto",
    closeButton: "Cerrar",
    terms: [
      {
        heading: "1. Objeto y Uso de la Cuenta",
        body: "Esta plataforma permite consultar ofertas del catálogo, reservar ítems temporalmente y registrar pedidos de compra. La cuenta es personal e intransferible y el comprador es responsable de proteger su contraseña.",
      },
      {
        heading: "2. Registro Verificado y Prevención de Fraudes",
        body: "Para proteger a todos los usuarios, el registro se permite solo con Google o proveedores de correo confiables con verificación. Correos temporales y usos automatizados abusivos son bloqueados.",
      },
      {
        heading: "3. Reserva, Pago y Confirmación",
        body: "Al avanzar al pago, los ítems seleccionados quedan reservados temporalmente para evitar ventas duplicadas. Los pagos con tarjeta son procesados por Stripe con confirmación automática; los pagos vía Zelle requieren comprobante para validación del administrador.",
      },
      {
        heading: "4. Entrega y Cancelaciones",
        body: "Confirmado el pago, la entrega la realiza directamente el administrador mediante el contacto registrado. Reservas vencidas o comprobantes no aprobados se cancelan y vuelven al catálogo.",
      },
    ],
    privacy: [
      {
        heading: "1. Datos Recopilados (Principio de Necesidad)",
        body: "Recopilamos solo lo mínimo necesario: nombre completo, correo electrónico, teléfono/WhatsApp, historial de pedidos y comprobantes Zelle enviados por ti. No solicitamos SSN ni dirección residencial en el registro.",
      },
      {
        heading: "2. Finalidad del Tratamiento",
        body: "Tus datos se utilizan exclusivamente para autenticar tu acceso, evitar cuentas falsas, procesar pedidos, validar pagos y coordinar la entrega con seguridad.",
      },
      {
        heading: "3. Seguridad y Pagos",
        body: "Ningún dato de tarjeta pasa o se guarda en nuestros servidores: todos los pagos con tarjeta se realizan en Stripe. Los comprobantes Zelle se almacenan en espacio privado solo para validar tu pedido.",
      },
      {
        heading: "4. Derechos del Titular",
        body: "Puedes solicitar acceso, corrección o eliminación de tus datos personales (respetando obligaciones legales de registro de transacciones) contactando al administrador de la plataforma.",
      },
    ],
  },
};
